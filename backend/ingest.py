import os
import glob
from typing import List
from dotenv import load_dotenv
import google.generativeai as genai
from pdf2image import convert_from_path
from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_core.messages import HumanMessage
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document


# Load environment variables
load_dotenv()

# Configuration
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
CHROMA_DB_DIR = os.getenv("CHROMA_DB_DIR", "./chroma_db")
DATA_DIR = "../data"

if not GOOGLE_API_KEY:
    raise ValueError("GOOGLE_API_KEY not found in .env file")

# ... imports ...
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage

# ... (keep load_dotenv and checks) ...

# Remove genai.configure(api_key=GOOGLE_API_KEY) as it is not needed for LangChain wrapper if passed explicitly or via env

def extract_text_from_image(image, page_num):
    """
    Uses Gemini 1.5 Flash to extract text from a PIL Image.
    """
    print(f"  - Extracting text from page {page_num} using Gemini Flash...")
    try:
        # Use a model confirmed to be available
        from google.genai.types import HarmCategory, HarmBlockThreshold
        llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash", 
            google_api_key=GOOGLE_API_KEY,
            safety_settings={
                HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
            }
        )
        
        # Convert PIL image to base64 or pass directly if supported.
        # LangChain's ChatGoogleGenerativeAI supports passing image_url with base64 data string.
        # Helper to convert PIL to base64
        import base64
        from io import BytesIO
        
        buffered = BytesIO()
        image.save(buffered, format="JPEG")
        img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
        
        message = HumanMessage(
            content=[
                {"type": "text", "text": "Please transcribe the Thai text in this image exactly as it appears. output only the raw text."},
                {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{img_str}"}}
            ]
        )
        
        response = llm.invoke([message])
        return response.content
    except Exception as e:
        print(f"    Error in Gemini call: {e}")
        return ""

def process_pdf(pdf_path: str) -> List[Document]:
    """
    Converts PDF to images, extracts text via OCR, and returns LangChain Documents.
    """
    print(f"Processing {pdf_path}...")
    try:
        images = convert_from_path(pdf_path)
    except Exception as e:
        print(f"Error converting PDF to images: {e}")
        return []

    documents = []
    full_text = ""
    
    for i, image in enumerate(images):
        page_num = i + 1
        try:
            page_text = extract_text_from_image(image, page_num)
            full_text += f"\n\n--- Page {page_num} ---\n\n" + page_text
            
            # Create a document for each page (optional, or can chunk later)
            # documents.append(Document(page_content=page_text, metadata={"source": pdf_path, "page": page_num}))
        except Exception as e:
            print(f"Error OCR-ing page {page_num}: {e}")

    # Chunking logic
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        separators=["\n\n", "\n", " ", ""]
    )
    
    chunks = text_splitter.create_documents([full_text], metadatas=[{"source": pdf_path}])
    print(f"  - Generated {len(chunks)} chunks from {pdf_path}")
    return chunks

def main():
    # Initialize Vector DB
    embeddings = GoogleGenerativeAIEmbeddings(model="models/embedding-001", google_api_key=GOOGLE_API_KEY)
    vector_store = Chroma(persist_directory=CHROMA_DB_DIR, embedding_function=embeddings)

    pdf_files = glob.glob(os.path.join(DATA_DIR, "*.pdf"))
    
    if not pdf_files:
        print(f"No PDF files found in {DATA_DIR}")
        return

    all_chunks = []
    for pdf_file in pdf_files:
        chunks = process_pdf(pdf_file)
        all_chunks.extend(chunks)

    if all_chunks:
        print(f"Adding {len(all_chunks)} documents to ChromaDB...")
        vector_store.add_documents(all_chunks)
        print("Ingestion complete!")
    else:
        print("No content extracted.")

if __name__ == "__main__":
    main()
