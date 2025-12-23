import os
import glob
from typing import List
from dotenv import load_dotenv
from pdf2image import convert_from_path
from tenacity import retry, stop_after_attempt, wait_exponential
from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_core.messages import HumanMessage
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document


# Load environment variables
print("Loading environment...")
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

# ... imports ...
from tenacity import retry, stop_after_attempt, wait_exponential

# ... configuration ...
PROCESSED_LOG_FILE = "processed_files.txt"

def load_processed_files():
    if os.path.exists(PROCESSED_LOG_FILE):
        with open(PROCESSED_LOG_FILE, "r") as f:
            return set(line.strip() for line in f)
    return set()

def mark_as_processed(pdf_filename):
    with open(PROCESSED_LOG_FILE, "a") as f:
        f.write(f"{pdf_filename}\n")

@retry(stop=stop_after_attempt(5), wait=wait_exponential(multiplier=1, min=4, max=10))
def extract_text_from_image(image, page_num):
    # ... (keep existing logic but remove the broad try/except to allow tenacity to catch errors) ...
    # ... except checking for "404" which likely won't resolve with retry if it was model mismatch, 
    # but "Server disconnected" is definitely worth retrying.
    
    # We will let the exception propagate so @retry catches it.
    print(f"  - Extracting text from page {page_num} using Gemini Flash...")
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

def process_pdf(pdf_path: str) -> List[Document]:
    # ... (existing process_pdf logic) ...
    print(f"Processing {pdf_path}...")
    try:
        images = convert_from_path(pdf_path)
    except Exception as e:
        print(f"Error converting PDF to images: {e}")
        return []

    full_text = ""
    for i, image in enumerate(images):
        page_num = i + 1
        try:
            page_text = extract_text_from_image(image, page_num)
            full_text += f"\n\n--- Page {page_num} ---\n\n" + page_text
        except Exception as e:
            print(f"Error OCR-ing page {page_num} after retries: {e}")
            # Continue to next page even if one fails
            continue

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        separators=["\n\n", "\n", " ", ""]
    )
    
    chunks = text_splitter.create_documents([full_text], metadatas=[{"source": pdf_path}])
    print(f"  - Generated {len(chunks)} chunks from {pdf_path}")
    return chunks

print("Defining main function...")
def main():
    print("Starting ingestion process...")
    # Initialize Vector DB
    print("Initializing embeddings and ChromaDB...")
    embeddings = GoogleGenerativeAIEmbeddings(model="models/embedding-001", google_api_key=GOOGLE_API_KEY)
    # Use persist_directory to ensure we are appending to the same DB
    vector_store = Chroma(persist_directory=CHROMA_DB_DIR, embedding_function=embeddings)
    
    print(f"Searching for PDFs in {DATA_DIR}...")
    pdf_files = sorted(glob.glob(os.path.join(DATA_DIR, "*.pdf")))
    processed_files = load_processed_files()
    
    print(f"Found {len(pdf_files)} PDF files.")
    if not pdf_files:
        print(f"No PDF files found in {os.path.abspath(DATA_DIR)}")
        return

    for pdf_file in pdf_files:
        filename = os.path.basename(pdf_file)
        if filename in processed_files:
            print(f"Skipping {filename} (already processed)")
            continue
            
        chunks = process_pdf(pdf_file)
        
        if chunks:
            print(f"  - Saving {len(chunks)} chunks to ChromaDB...")
            vector_store.add_documents(chunks)
            mark_as_processed(filename)
            print(f"  - Done with {filename}")
        else:
            print(f"  - No content for {filename}, skipping DB add.")

    print("Ingestion complete!")


if __name__ == "__main__":
    print("Running main function...")
    main()
