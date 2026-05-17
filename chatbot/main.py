from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import json
import re

app = FastAPI()

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, change to specific domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Knowledge Base
try:
    with open("knowledge.json", "r", encoding="utf-8") as f:
        knowledge_base = json.load(f)
except FileNotFoundError:
    knowledge_base = []
    print("Warning: knowledge.json not found.")

class ChatRequest(BaseModel):
    message: str

@app.get("/")
def read_root():
    return {"status": "Chatbot is running"}

@app.post("/chat")
def chat(request: ChatRequest):
    user_message = request.message.lower()
    
    # 1. Exact/Partial Key Match (Simple Logic)
    best_match = None
    
    # 1. Exact Match Priority (For slash commands like /kontak)
    for item in knowledge_base:
        if user_message in item["keywords"]:
            best_match = item["answer"]
            break
            
    # 2. Loose Match (For natural sentences)
    if not best_match:
        for item in knowledge_base:
            for keyword in item["keywords"]:
                # Prevent short keywords (like 'ta') from matching inside words (like 'kontak')
                if len(keyword) < 3: 
                    # Only match short keywords if they appear as whole words
                    words = re.findall(r'\w+', user_message)
                    if keyword not in words:
                        continue
                
                if keyword in user_message:
                    best_match = item["answer"]
                    break
            if best_match:
                break
            
    # 2. Fallback Response
    if not best_match:
        best_match = "Maaf, saya belum mengerti pertanyaan itu. Bisa hubungi admin via WhatsApp untuk detailnya?"

    return {"response": best_match}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
