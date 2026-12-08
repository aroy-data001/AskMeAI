from pydantic import BaseModel

class jobD (BaseModel):
    role: str
    minimum_experience: float | None = None
    required_skills: list[str]
    preferred_skills: list[str] = []
    minimum_education: str | None = None

job_final_schema = jobD.model_json_schema()



class RelevantProject(BaseModel):
    name: str
    relevance: str


class JDEvaluation(BaseModel):
    matching_skills: list[str]
    missing_skills: list[str]
    relevant_experience: list[str]
    relevant_projects: list[RelevantProject]
    education_compatibility: str
    overall_suitability: str


class JDMatchResponse(BaseModel):
    match_score: float
    verdict: str
    evaluation: JDEvaluation
