from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from dotenv import load_dotenv
import os

load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
CHROMA_DB_DIR = os.getenv("CHROMA_DB_DIR", "./chroma_db")

embeddings = GoogleGenerativeAIEmbeddings(model="models/embedding-001", google_api_key=GOOGLE_API_KEY)
vector_store = Chroma(persist_directory=CHROMA_DB_DIR, embedding_function=embeddings)

# Query specifically for meeting 171 to see its content
print("\n--- Inspecting content of Meeting 171 ---")
# Search for common word likely to be in text
results = vector_store.similarity_search("กรรมการ", k=100)

for d in results:
    if "171" in d.metadata.get('source', ''):
        print(f"\nSOURCE: {d.metadata.get('source')}")
        print("CONTENT SNIPPET:")
        print(d.page_content[:500]) # Print more content
        print("-" * 50)
