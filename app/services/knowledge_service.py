
from functools import lru_cache
from pathlib import Path

from app.services.resume_parse import extract_resume
from app.services.resume_format import create_resume_json


BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"

RESUME_PATH = DATA_DIR / "Arkapravo_Roy_AI_GenAI_Resume.pdf"
SOFT_QUESTIONS_PATH = DATA_DIR / "soft_questions.md"


@lru_cache(maxsize=1)
def get_knowledge_base():

    # Load and parse resume
    parsed_resume = extract_resume(RESUME_PATH)
    json_resume = create_resume_json(parsed_resume)

    # Load HR and soft-skills knowledge
    soft_questions = SOFT_QUESTIONS_PATH.read_text(encoding="utf-8")

    return parsed_resume, json_resume, soft_questions


def get_resume_json():
    """Backward-compatible function for existing code."""
    parsed_resume, json_resume, _ = get_knowledge_base()
    return parsed_resume, json_resume
