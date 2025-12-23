from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI



load_dotenv()

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development, allow all. In prod, specify frontend URL.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Configuration
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
CHROMA_DB_DIR = os.getenv("CHROMA_DB_DIR", "./chroma_db")

# Initialize Vector Store & LLM
embeddings = GoogleGenerativeAIEmbeddings(model="models/embedding-001", google_api_key=GOOGLE_API_KEY)
# Add allow_dangerous_deserialization=True if needed for older pickle files, but usually safe for new chroma
vector_store = Chroma(persist_directory=CHROMA_DB_DIR, embedding_function=embeddings)

llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash", google_api_key=GOOGLE_API_KEY, temperature=0.3)

class QueryRequest(BaseModel):
    query: str

class QueryResponse(BaseModel):
    answer: str
    sources: list

@app.get("/")
def read_root():
    return {"message": "Thai Constitutional Notes Search API"}

@app.post("/chat", response_model=QueryResponse)
def chat(request: QueryRequest):
    try:
        # 1. Parse Query for Meeting Number
        import re
        import glob
        meeting_match = re.search(r"ครั้งที่\s*(\d+)", request.query)
        
        filter_dict = None
        if meeting_match:
            meeting_num = meeting_match.group(1)
            print(f"Detected intent for Meeting {meeting_num}. resolving full filename...")
            
            # Find the actual filename
            search_pattern = os.path.join(os.path.dirname(CHROMA_DB_DIR), "../data", f"ครั้งที่ {meeting_num}*.pdf")
            # Note: DATA_DIR is "../data" relative to this script usually, but verify path.
            # safe assumption: rely on the glob pattern we used in ingest.py
            
            # ingest.py uses "../data". main.py is in "backend/", so "../data" is correct.
            matches = glob.glob(f"../data/ครั้งที่ {meeting_num} *.pdf")
            
            if matches:
                full_source_path = matches[0] # Use the first match
                print(f"Resolved to source: {full_source_path}")
                
                # Use NATIVE Chroma filter for exact match
                # Check if we need to adjust path relative to what was stored.
                # In ingest.py: pdf_files = glob.glob(os.path.join(DATA_DIR, "*.pdf"))
                # DATA_DIR = "../data"
                # So stored source is "../data/Filename.pdf"
                
                filter_dict = {"source": full_source_path}
                docs = vector_store.similarity_search(request.query, k=30, filter=filter_dict)
            else:
                 print(f"Warning: Could not find file for Meeting {meeting_num}")
                 docs = vector_store.similarity_search(request.query, k=30)
                 
        else:
             # Standard search
             docs = vector_store.similarity_search(request.query, k=30)

        print(f"Query: {request.query}")
        print(f"Retrieved {len(docs)} docs:")
        with open("debug_retrieval.log", "w") as f:
            f.write(f"Query: {request.query}\n")
            for i, d in enumerate(docs):
                log_entry = f"{i+1}. Source: {d.metadata.get('source')} (Content len: {len(d.page_content)})"
                print(f"  {log_entry}")
                print(f"     Preview: {d.page_content[:200]}...") 
                f.write(f"{log_entry}\nPreview: {d.page_content[:200]}...\n\n")
        
        # 2. Build Context
        context_parts = []
        for d in docs:
            source_path = d.metadata.get('source', 'Unknown')
            filename = os.path.basename(source_path) # Clean up path to just filename
            context_parts.append(f"--- Document: {filename} ---\n{d.page_content}")
        
        context = "\n\n".join(context_parts)
        
        # 3. Generate Answer
        prompt = f"""You are an intelligent assistant analyzing Thai Constitutional Meeting Notes.
Use the following pieces of retrieved context to answer the question. 
The context includes filenames (e.g., 'ครั้งที่ 171') which indicate the meeting number.

Context:
{context}

Question: {request.query}

Answer in Thai. If the information is not in the text, say so, but check the filenames carefully."""
        
        response = llm.invoke(prompt)
        answer = response.content
        
        # Deduplicate sources
        unique_matches = {}
        for doc in docs:
            src = doc.metadata.get("source", "Unknown")
            if src not in unique_matches:
                unique_matches[src] = doc.page_content[:200]
        
        sources = [
            {"source": src, "content_snippet": snippet} 
            for src, snippet in unique_matches.items()
        ]
        
        return QueryResponse(answer=answer, sources=sources)
    except Exception as e:
        print(f"Error processing request: {e}")
        raise HTTPException(status_code=500, detail=str(e))
