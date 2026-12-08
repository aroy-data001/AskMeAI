import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from uuid import uuid4
from pydantic import BaseModel, Field
import json
from app.schemas.job_schema import JDMatchResponse
from app.core.chat_handler import create_conversation_history, handle_chat, handle_job_match
from groq import APIConnectionError, APIStatusError

class ChatRequest(BaseModel):
    session_id: str | None = None
    message: str = Field(min_length=1)

class ChatResponse(BaseModel):
    session_id: str
    message: str

class JDmatching(BaseModel):
    job_description: str = Field(min_length=1)

app = FastAPI()

# Allow the browser frontend to call this API. Set CORS_ORIGINS in .env to your
# deployed frontend URL(s), comma-separated. No wildcard: only listed origins.
_origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=_origins, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])

@app.get("/")
def home():
    return {
        "message": "Hi! This is AskMeAPI! It is Running!"
    }

conversation_history = {}

@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    session_id = request.session_id or str(uuid4())

    if session_id not in conversation_history:
        conversation_history[session_id] = create_conversation_history()
    
    history = conversation_history[session_id]
    answer: str | None = None
    try:
        answer = handle_chat(request.message, history)
    except (APIStatusError, APIConnectionError) as exc:
        if isinstance(exc, APIStatusError):
            raise HTTPException(status_code=502, detail="AI service failed") from exc
        else:
            raise HTTPException(status_code=503, detail="Unable to connect with AI") from exc

    if answer is None:
        raise HTTPException(status_code=500, detail="Chat handler returned no answer")

    return ChatResponse(
        session_id=session_id,
        message=answer
    )

@app.post("/match", response_model=JDMatchResponse)
def jd_match(job_desc: JDmatching):
    try:
        result = handle_job_match(job_desc.job_description)
        if result is None:
            raise HTTPException(status_code=500, detail="Job match handler returned no result")
        try:
            answer = json.loads(result)
        except json.JSONDecodeError as exc:
            raise HTTPException(status_code=502, detail="502 Bad Gateway!") from exc
    except (APIStatusError, APIConnectionError) as exc:
        if isinstance(exc, APIStatusError):
            raise HTTPException(status_code=502, detail="AI service failed") from exc
        else:
            raise HTTPException(status_code=503, detail="Unable to connect with AI") from exc 
    return answer