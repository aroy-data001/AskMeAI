
import os
import json
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from groq import APIConnectionError, APIStatusError

from app.schemas.job_schema import JDMatchResponse
from app.core.chat_handler import (
    create_conversation_history,
    handle_chat,
    handle_job_match
)


class ChatRequest(BaseModel):
    session_id: str | None = None
    message: str = Field(min_length=1)


class JDmatching(BaseModel):
    job_description: str = Field(min_length=1)


app = FastAPI()


# CORS configuration
_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)


@app.get("/")
def home():
    return {
        "message": "Hi! This is AskMeAPI! It is Running!"
    }


conversation_history = {}


@app.post("/chat")
def chat(request: ChatRequest):
    session_id = request.session_id or str(uuid4())

    if session_id not in conversation_history:
        conversation_history[session_id] = create_conversation_history()

    history = conversation_history[session_id]

    def generate():
        # Send the session ID before generating tokens.
        yield json.dumps({
            "type": "session",
            "session_id": session_id
        }) + "\n"

        try:
            for text_chunk in handle_chat(
                request.message,
                history
            ):
                yield json.dumps({
                    "type": "token",
                    "content": text_chunk
                }, ensure_ascii=False) + "\n"

            yield json.dumps({
                "type": "done"
            }) + "\n"

        except APIStatusError:
            yield json.dumps({
                "type": "error",
                "message": "AI service failed. Please try again."
            }) + "\n"

        except APIConnectionError:
            yield json.dumps({
                "type": "error",
                "message": "Unable to connect with AI. Please try again."
            }) + "\n"

        except Exception:
            yield json.dumps({
                "type": "error",
                "message": "Something went wrong while generating the response."
            }) + "\n"

    return StreamingResponse(
        generate(),
        media_type="application/x-ndjson",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )


@app.post("/match", response_model=JDMatchResponse)
def jd_match(job_desc: JDmatching):
    try:
        result = handle_job_match(job_desc.job_description)

        if result is None:
            raise HTTPException(
                status_code=500,
                detail="Job match handler returned no result"
            )

        try:
            answer = json.loads(result)
        except json.JSONDecodeError as exc:
            raise HTTPException(
                status_code=502,
                detail="502 Bad Gateway!"
            ) from exc

    except (APIStatusError, APIConnectionError) as exc:
        if isinstance(exc, APIStatusError):
            raise HTTPException(
                status_code=502,
                detail="AI service failed"
            ) from exc
        else:
            raise HTTPException(
                status_code=503,
                detail="Unable to connect with AI"
            ) from exc

    return answer
