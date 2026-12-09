"""
Verified portfolio project catalogue for AskMeAI.

The LLM never generates project URLs. Project metadata and links are resolved
from this trusted catalogue.
"""

PROJECTS = [
    {
        "id": "askmeai",
        "name": "AskMeAI",
        "category": "AI / Generative AI",
        "description": "An AI-powered interactive portfolio assistant that lets recruiters explore a candidate's professional profile through natural-language conversations.",
        "technologies": ["Python", "FastAPI", "Groq", "React", "TypeScript"],
        "status": "Deployed",
        "github_url": "https://github.com/aroy-data001/AskMeAI",
        "demo_url": "https://askmeai-aroy.app",
        "categories": ["ai", "llm", "backend", "portfolio"],
        "keywords": ["askmeai", "portfolio assistant", "groq", "fastapi", "generative ai", "llm chatbot"],
    },
    {
        "id": "resume-parser",
        "name": "Resume Parser & Job Match Evaluator",
        "category": "AI / NLP",
        "description": "A command-line application that extracts structured information from PDF and DOCX resumes, parses job descriptions, and evaluates candidate fit using an LLM and Pydantic models.",
        "technologies": ["Python", "Groq API", "Pydantic", "pypdf", "python-docx"],
        "status": "CLI implementation",
        "github_url": "https://github.com/aroy-data001/resume-parser",
        "demo_url": None,
        "categories": ["ai", "llm", "nlp", "python"],
        "keywords": ["resume parser", "resume parsing", "job match", "job matching", "candidate evaluation", "pydantic", "document parsing"],
    },
    {
        "id": "data-warehouse",
        "name": "Data Warehouse & Analytics",
        "category": "Data Engineering / Analytics",
        "description": "A SQL Server data warehouse built with Bronze, Silver, and Gold layers, dimensional modelling, ETL transformations, and a related sales analytics/reporting repository.",
        "technologies": ["SQL Server", "T-SQL", "ETL", "Star Schema", "Power BI"],
        "status": "Implemented",
        "github_url": "https://github.com/aroy-data001/Data-Warehousing",
        "related_urls": [{"label": "Sales Analytics Repository", "url": "https://github.com/aroy-data001/Data-analysis-warehousing"}],
        "demo_url": None,
        "categories": ["data-engineering", "data-warehouse", "sql", "analytics", "bi"],
        "keywords": ["data engineering", "data engineer", "data warehouse", "data warehousing", "sql server", "medallion", "bronze", "silver", "gold", "etl", "star schema", "dimensional modeling", "dimensional modelling", "power bi", "sales analytics", "business intelligence", "analytics"],
    },
    {
        "id": "cardiowatch",
        "name": "CardioWatch — Cardiac Risk Monitoring System",
        "category": "Machine Learning / Healthcare",
        "description": "A team-based academic project in development, exploring machine-learning cardiac risk classification and a proposed IoT-based real-time monitoring architecture.",
        "technologies": ["Python", "Scikit-learn", "Pandas", "NumPy", "FastAPI"],
        "status": "In Development",
        "github_url": "https://github.com/aroy-data001/CardioWatch---Cardiac-Risk-Monitoring-System",
        "demo_url": None,
        "categories": ["machine-learning", "healthcare", "iot", "python"],
        "keywords": ["cardiowatch", "cardiac", "heart", "healthcare", "iot", "sensor", "risk prediction", "scikit-learn", "machine learning"],
    },
]


def find_relevant_projects(message: str, limit: int = 5) -> list[dict]:
    """Select cards from catalogue using explicit project/technology keywords."""
    query = message.casefold()
    project_intent_terms = (
        "project", "projects", "built", "developed", "portfolio",
        "github", "repository", "repositories", "work", "show me",
    )
    if not any(term in query for term in project_intent_terms):
        return []

    scored = []
    for project in PROJECTS:
        score = 0
        for keyword in project["keywords"]:
            if keyword in query:
                score += 3 if " " in keyword else 2
        for technology in project["technologies"]:
            if technology.casefold() in query:
                score += 2
        if score:
            scored.append((score, project))

    # A broad projects request should display the full portfolio catalogue.
    if not scored and any(term in query for term in ("project", "projects", "portfolio", "github", "repositories")):
        return PROJECTS[:limit]

    scored.sort(key=lambda item: item[0], reverse=True)
    return [project for _, project in scored[:limit]]
