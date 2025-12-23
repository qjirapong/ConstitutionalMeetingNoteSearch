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
        # 1. Retrieve relevant documents
        docs = vector_store.similarity_search(request.query, k=5)
        
        # 2. Build Context
        context = "\n\n".join([f"Source: {d.metadata.get('source', 'Unknown')}\nContent: {d.page_content}" for d in docs])
        
        # 3. Generate Answer
        prompt = f"""You satisfy the query based ONLY on the following context.
        If the answer is not in the context, say so.
        Context:
        {context}
        
        Question: {request.query}
        Answer (in Thai):"""
        
        response = llm.invoke(prompt)
        answer = response.content
        
        sources = [
            {"source": doc.metadata.get("source", "Unknown"), "content_snippet": doc.page_content[:200]} 
            for doc in docs
        ]
        
        return QueryResponse(answer=answer, sources=sources)
    except Exception as e:
        print(f"Error processing request: {e}")
        raise HTTPException(status_code=500, detail=str(e))
