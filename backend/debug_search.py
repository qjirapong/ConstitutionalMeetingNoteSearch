from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from dotenv import load_dotenv
import os

load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
CHROMA_DB_DIR = os.getenv("CHROMA_DB_DIR", "./chroma_db")

embeddings = GoogleGenerativeAIEmbeddings(model="models/embedding-001", google_api_key=GOOGLE_API_KEY)
vector_store = Chroma(persist_directory=CHROMA_DB_DIR, embedding_function=embeddings)

query = "นาย อัชพร จารุจินดา"
print(f"Searching for: {query}")

# 1. Similarity Search
print("\n--- Similarity Search (k=5) ---")
docs = vector_store.similarity_search(query, k=5)
for i, d in enumerate(docs):
    print(f"{i+1}. {d.metadata.get('source')} - {d.page_content[:150]}...")

# 2. Text Search Check (if possible, though Chroma doesn't support regex search easily, we can check retrieved docs deeply)
print("\n--- Checking for exact substring match in top results ---")
found = False
for d in docs:
    if "อัชพร" in d.page_content:
        print(f"FOUND 'อัชพร' in {d.metadata.get('source')}")
        found = True

if not found:
    print("\nWARNING: 'อัชพร' not found in top 5 chunks. The OCR might have missed it or spelled it differently.")
