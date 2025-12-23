# Thai Constitutional Notes AI Agent

## Setup

1.  **Add API Key**:
    -   Open `backend/.env`
    -   Replace `your_gemini_api_key_here` with your actual Google Gemini API Key (Get it from [Google AI Studio](https://aistudio.google.com/)).

2.  **Add Data**:
    -   Place your PDF files (scanned or text) into the `data/` folder.

## Running the App

### 1. Ingestion (Run once or when adding new PDFs)
Process the PDFs to build the search index.
```bash
cd backend
source venv/bin/activate
python ingest.py
```
*Note: This might take a while depending on the number of pages, as it uses AI to read each page.*

### 2. Start Backend Server
```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload --port 8000
```

### 3. Start Frontend
Open a new terminal:
```bash
cd frontend
npm run dev
```

Visit `http://localhost:3000` to chat with your documents!
