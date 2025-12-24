
import os
import glob
import json
import base64
from io import BytesIO
from typing import Optional, Dict
from dotenv import load_dotenv
from pdf2image import convert_from_path
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage
from pydantic import BaseModel, Field

# Load environment variables
load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
DATA_DIR = "../data"
METADATA_FILE = "meeting_metadata.json"

if not GOOGLE_API_KEY:
    raise ValueError("GOOGLE_API_KEY not found in .env file")

class MeetingMetadata(BaseModel):
    meeting_number: Optional[str] = Field(description="The meeting number (ครั้งที่)")
    meeting_date: Optional[str] = Field(description="The date of the meeting as written in the document")
    meeting_place: Optional[str] = Field(description="The specific location/room where the meeting was held")
    original_filename: str = Field(description="The source filename")

def load_existing_metadata() -> Dict[str, dict]:
    if os.path.exists(METADATA_FILE):
        try:
            with open(METADATA_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except json.JSONDecodeError:
            return {}
    return {}

def save_metadata(data: Dict[str, dict]):
    with open(METADATA_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

def extract_info_from_first_page(pdf_path: str) -> Optional[MeetingMetadata]:
    print(f"Processing {os.path.basename(pdf_path)}...")
    try:
        # Convert only the first page
        images = convert_from_path(pdf_path, first_page=1, last_page=1)
        if not images:
            print(f"  - Could not convert first page of {pdf_path}")
            return None
            
        image = images[0]
        
        # Prepare for LLM
        buffered = BytesIO()
        image.save(buffered, format="JPEG")
        img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
        
        llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash", 
            google_api_key=GOOGLE_API_KEY,
            temperature=0
        )
        
        # Use structured output mapping
        structured_llm = llm.with_structured_output(MeetingMetadata)
        
        response = structured_llm.invoke([
            HumanMessage(
                content=[
                    {"type": "text", "text": "Extract the meeting details from this header page. Focus on the meeting number, full date, and the MEETING PLACE (venue/room). If the place is mentioned, extract it exactly. If not found, leave null."},
                    {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{img_str}"}}
                ]
            )
        ])
        
        # Inject filename manually since LLM doesn't know it
        response.original_filename = os.path.basename(pdf_path)
        return response

    except Exception as e:
        print(f"  - Error processing {pdf_path}: {e}")
        return None

def main():
    print("Starting metadata extraction...")
    existing_data = load_existing_metadata()
    pdf_files = sorted(glob.glob(os.path.join(DATA_DIR, "*.pdf")))
    
    print(f"Found {len(pdf_files)} PDFs. {len(existing_data)} already processed.")
    
    updated_count = 0
    
    for pdf_file in pdf_files:
        filename = os.path.basename(pdf_file)
        if filename in existing_data:
            continue
            
        metadata = extract_info_from_first_page(pdf_file)
        if metadata:
            existing_data[filename] = metadata.dict()
            updated_count += 1
            # Save incrementally
            if updated_count % 5 == 0:
                save_metadata(existing_data)
                print(f"  - Saved progress ({updated_count} new files)")
                
    # Final save
    save_metadata(existing_data)
    print(f"Extraction complete. Total metadata records: {len(existing_data)}")

if __name__ == "__main__":
    main()
