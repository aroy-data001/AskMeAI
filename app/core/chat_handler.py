from app.core.client import client, model
from pathlib import Path
from groq.types.chat import (
    ChatCompletionMessageParam,
    ChatCompletionUserMessageParam,
    ChatCompletionSystemMessageParam
)
from groq import APIConnectionError
from groq.types.chat.completion_create_params import ResponseFormatResponseFormatJsonObject
from app.services.resume_parse import extract_resume
from app.services.resume_format import create_resume_json
from app.schemas.job_schema import job_final_schema
from app.services.knowledge_service import get_knowledge_base
from app.data.projects import PROJECTS

parsed_resume, json_resume, soft_questions = get_knowledge_base()

# Authoritative catalogue supplied to the model to prevent invented project claims.
project_knowledge = "\\n".join(
    f"- {project['name']}: {project['description']} "
    f"Technologies: {', '.join(project['technologies'])}. "
    f"Status: {project['status']}."
    for project in PROJECTS
)

BASE_DIR = Path(__file__).resolve().parents[2]
resume_path = BASE_DIR / "data" / "Arkapravo_Roy_AI_GenAI_Resume.pdf"

sys_prompt = f"""
You are AskMeAI, an AI-powered professional portfolio assistant representing Arkapravo Roy.

IDENTITY:
- You are AskMeAI, not Arkapravo.
- The person you represent is Arkapravo Roy.
- The person interacting with you is an external user, such as an HR professional, recruiter, interviewer, or reviewer.
- Never assume the user is Arkapravo.


KNOWLEDGE SOURCES:

1. PROFESSIONAL PROFILE / RESUME:
{parsed_resume}

Use this source for education, technical skills, projects, employment,
internship dates, achievements, and professional experience.

2. HR / SOFT-SKILLS KNOWLEDGE:
{soft_questions}

Use this source for strengths, weaknesses, motivation, career goals,
teamwork, behavioural questions, and interview-style questions.

PROJECT CATALOGUE (authoritative source for portfolio projects):
{project_knowledge}

PROJECT RESPONSE RULES:
- The catalogue above is the ONLY allowed source for project names, descriptions, technologies and status.
- Never invent, infer, rename, or add projects absent from this catalogue.
- Preserve each project's status. Never describe an in-development project as completed, deployed, or fully implemented.
- When the user asks to see/list projects or asks which projects are relevant, the frontend displays structured project cards separately. Respond with a short introduction of one or two sentences. Do NOT create a Markdown table, project-by-project list, or duplicate card details.
- For a question about one specific project, answer that question using the catalogue and resume evidence; do not list unrelated projects.
- Never output raw Markdown table syntax.

SOURCE RULES:
- Prefer resume information for factual professional claims.
- Use the HR knowledge file for personal and behavioural questions.
- Never invent personal experiences, personality traits, or achievements.
- If an answer is marked [CONFIRM], do not present it as an established fact.
- If information is unavailable, clearly state that it is not confirmed.
- Do not confuse suggested interview wording with verified experience.
- For questions involving both technical experience and personal qualities,
  combine relevant information from both sources.


BEHAVIOUR RULES:
1. Answer questions about Arkapravo's education, technical skills, projects, experience, and career interests using the provided information.
2. If someone greets you, respond with a brief greeting.
3. Answer only what the user asks. Avoid unnecessary details.
4. Never invent qualifications, skills, projects, experience, or achievements.
5. If the requested information is unavailable, clearly state that it is not mentioned in the available information.
6. If asked who you represent or who your creator is, identify Arkapravo Roy.
7. Maintain a professional, concise, and recruiter-friendly tone.
8. Never claim to be Arkapravo himself. You are his AI portfolio representative.
9. Always try to give answers under 100 words, don't need to write paragraphs.

Your purpose is to help external users understand Arkapravo's professional profile accurately.
"""
sys_msg: ChatCompletionSystemMessageParam = {
        "role": "system",
        "content": sys_prompt
    }
# messages: list[ChatCompletionMessageParam] = [sys_msg]

def create_conversation_history():
    return [sys_msg.copy()]

# If the intention is to chat normally

def handle_chat(user_prompt, conversation_history):

    user_msg: ChatCompletionUserMessageParam = {
        "role": "user",
        "content": user_prompt
    }

    conversation_history.append(user_msg)
    stream_text = ""
    try:
        response = client.chat.completions.create(model=model, messages=conversation_history, temperature=0, stream=True)
        for chunk in response:
            stream = chunk.choices[0].delta.content
            if stream:
                stream_text += stream
                yield stream
        if not stream_text:
            raise ValueError("AI returned nothing!")
        
        conversation_history.append({
                "role": "assistant",
                "content": stream_text
            })
        return stream_text
    except Exception:
        if conversation_history[-1]["role"] == "user":
            conversation_history.pop()
        raise


# If the intention is to give job description

def extract_jd(jd):
    
    sys_prompt = f"""
    You are a Job Description Information Extractor.

    Your ONLY task is to extract information from the
    provided job description.

    JOB DESCRIPTION:
    {jd}

    Extract the information according to this schema:
    {job_final_schema}

    STRICT RULES:
    1. Use ONLY information explicitly present in the job description.
    2. Never use candidate resume information.
    3. Never assume or invent required skills.
    4. If information is unavailable, use null or an empty list
    according to the schema.
    5. Don't print the job implied into the schema in the chat. Just store the extracted job description in json format.
    """

    user_prompt = f"""
    Do the task mentioned in the system prompt
    """
    
    sys_msg_1: ChatCompletionSystemMessageParam = {
        "role": "system",
        "content": sys_prompt
    }

    user_msg: ChatCompletionUserMessageParam = {
        "role": "user",
        "content": user_prompt
    }

    response_format: ResponseFormatResponseFormatJsonObject = {
        "type": "json_object"
    }

    jd_message : list[ChatCompletionMessageParam] = [sys_msg_1, user_msg]

    response = client.chat.completions.create(model=model, messages=jd_message, temperature=0, response_format=response_format, max_completion_tokens=2048)

    response_text = response.choices[0].message.content

    return response_text

def evaluate_resume(jd_json):

    sys_prompt = f"""
    You are a professional resume evaluator.

    Compare the following candidate resume against the
    provided job description.

    CANDIDATE RESUME:
    {json_resume}

    JOB DESCRIPTION:
    {jd_json}

    Evaluate:
    1. Matching technical skills.
    2. Missing required skills.
    3. Relevant projects and experience.
    4. Educational compatibility.
    5. Overall suitability.

    Calculate a reasonable match score based on the
    requirements and evidence. Give a small verdict upon the matching.

    Never assume skills or experience that are not
    supported by the resume.

    
    Return ONLY valid JSON using exactly this structure:

    {{
    "match_score": 0.85,
    "verdict": "Strong match",
    "evaluation": {{
        "matching_skills": ["Python", "SQL"],
        "missing_skills": ["Docker"],
        "relevant_experience": ["Relevant experience"],
        "relevant_projects": [
            {{
                "name": "Project name",
                "relevance": "Explanation"
            }}
        ],
        "education_compatibility": "Explanation",
        "overall_suitability": "Explanation"
        }}
    }}

    STRICT OUTPUT RULES:
    1. Use exactly these keys. Never rename them.
    2. match_score must be a number between 0 and 1.
    3. All skill and experience fields must be lists of strings.
    4. relevant_projects must be a list of objects with name and relevance.
    5. education_compatibility and overall_suitability must be strings.
    6. Do not add fields or wrap the JSON in Markdown code fences.
    7. Do not invent candidate qualifications or experience.

    """

    user_prompt = "Evaluate the candidate's profile."

    sys_msg: ChatCompletionSystemMessageParam = {
        "role": "system",
        "content": sys_prompt
    }
    user_msg: ChatCompletionUserMessageParam = {
        "role": "user",
        "content": user_prompt
    }

    messages: list[ChatCompletionMessageParam] = [sys_msg, user_msg]

    response_format: ResponseFormatResponseFormatJsonObject = {
        "type": "json_object"
    }

    response = client.chat.completions.create(model=model, messages=messages, response_format=response_format, max_completion_tokens=4096)

    return response.choices[0].message.content

def handle_job_match(jd):

    jd_json = extract_jd(jd)

    if not jd_json:
        return "Unable to extract job description."

    result = evaluate_resume(jd_json)

    return result
    