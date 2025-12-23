from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI



load_dotenv()

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

# Mount data directory for file access
data_dir = os.path.join(os.path.dirname(__file__), "../data")
if os.path.exists(data_dir):
    app.mount("/files", StaticFiles(directory=data_dir), name="files")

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
        
        # 2. Intelligent Query Expansion
        # If the user asks "Who" (ใคร) or about positions, append keywords to find the attendee list.
        search_query = request.query
        if "ใคร" in request.query or "ประธาน" in request.query or "กรรมการ" in request.query:
             # Append context clues to find the header/roster
             search_query += " รายชื่อผู้เข้าประชุม ตำแหน่ง ประธานกรรมการ"
             print(f"Augmented Query: {search_query}")

        filter_dict = None
        if meeting_match:
            meeting_num = meeting_match.group(1)
            print(f"Detected intent for Meeting {meeting_num}. resolving full filename...")
            
            # Find the actual filename
            search_pattern = os.path.join(os.path.dirname(CHROMA_DB_DIR), "../data", f"ครั้งที่ {meeting_num}*.pdf")
            matches = glob.glob(f"../data/ครั้งที่ {meeting_num} *.pdf")
            
            if matches:
                full_source_path = matches[0] 
                print(f"Resolved to source: {full_source_path}")
                filter_dict = {"source": full_source_path}
                docs = vector_store.similarity_search(search_query, k=30, filter=filter_dict)
            else:
                 print(f"Warning: Could not find file for Meeting {meeting_num}")
                 docs = vector_store.similarity_search(search_query, k=30)
                 
        else:
             # Standard search (augmented)
             docs = vector_store.similarity_search(search_query, k=30)

        print(f"Query: {request.query}")
        print(f"Retrieved {len(docs)} docs:")
        with open("debug_retrieval.log", "w") as f:
            f.write(f"Query: {request.query}\n")
            for i, d in enumerate(docs):
                log_entry = f"{i+1}. Source: {d.metadata.get('source')} (Content len: {len(d.page_content)})"
                print(f"  {log_entry}")
                print(f"     Preview: {d.page_content[:200]}...") 
                f.write(f"{log_entry}\nPreview: {d.page_content[:200]}...\n\n")

        # 3. Construct Context for LLM
        context_parts = []
        for doc in docs:
            valid_source = doc.metadata.get("source", "Unknown").split("/")[-1]
            content = doc.page_content
            context_parts.append(f"--- Document: {valid_source} ---\n{content}")
        
        full_context = "\n\n".join(context_parts)

        # 4. Generate Answer
        system_instruction = """You are an AI assistant helping a user search through Thai Constitutional Drafting Committee Meeting Notes (บันทึกการประชุมคณะกรรมการร่างรัฐธรรมนูญ).
The Chairman of this committee is typically 'นายมีชัย ฤชุพันธุ์' (Meechai Ruchuphan).
Answer the user's question based ONLY on the provided context. 
If the context contains the answer, be specific.
If the context mentions 'Chairman' (ประธาน) speaking but does not explicitly name him in that specific text chunk, you may infer it is likely Mr. Meechai Ruchuphan, but state that "Context implies...".
If the documents list attendees, use that to identify roles.
Answer in Thai."""
        
        prompt = f"""{system_instruction}

Context:
{full_context}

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
