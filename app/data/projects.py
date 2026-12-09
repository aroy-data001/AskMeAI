"""
Verified portfolio project catalogue for AskMeAI.

Keep repository URLs and project metadata here rather than asking the LLM
to generate links. The chat layer can select project IDs; the API layer
should resolve those IDs against this catalogue.
"""

PROJECTS = [
    {
        "id": "askmeai",
        "name": "AskMeAI",
        "category": "AI / Generative AI",
        "description": (
            "An AI-powered interactive portfolio assistant that lets "
            "recruiters explore a candidate's professional profile through "
            "natural-language conversations."
        ),
        "technologies": ["Python", "FastAPI", "Groq", "React", "TypeScript"],
        "status": "Deployed",
        "github_url": "https://github.com/aroy-data001/AskMeAI",
        "demo_url": "https://askmeai-aroy.app",
        "categories": ["ai", "llm", "backend", "portfolio"],
        "featured": True,
    },
    {
        "id": "resume-parser",
        "name": "Resume Parser & Job Match Evaluator",
        "category": "AI / NLP",
        "description": (
            "A command-line application that extracts structured information "
            "from PDF and DOCX resumes, parses job descriptions, and evaluates "
            "candidate fit using an LLM and Pydantic models."
        ),
        "technologies": ["Python", "Groq API", "Pydantic", "pypdf", "python-docx"],
        "status": "CLI implementation",
        "github_url": "https://github.com/aroy-data001/resume-parser",
        "demo_url": None,
        "categories": ["ai", "llm", "nlp", "python"],
        "featured": True,
    },
    {
        "id": "data-warehouse",
        "name": "Data Warehouse & Analytics",
        "category": "Data Engineering / Analytics",
        "description": (
            "A SQL Server data warehousing and analytics solution using "
            "Bronze, Silver, and Gold layers, dimensional modelling, "
            "ETL transformations, and Power BI reporting."
        ),
        "technologies": ["SQL Server", "T-SQL", "ETL", "Star Schema", "Power BI"],
        "status": "Implemented",
        "github_url": "https://github.com/aroy-data001/Data-Warehousing",
        "related_urls": [
            {
                "label": "Sales Analytics Repository",
                "url": "https://github.com/aroy-data001/Data-analysis-warehousing",
            }
        ],
        "demo_url": None,
        "categories": ["data-engineering", "data-warehouse", "sql", "analytics", "bi"],
        "featured": True,
    },
    {
        "id": "cardiowatch",
        "name": "CardioWatch — Cardiac Risk Monitoring System",
        "category": "Machine Learning / Healthcare",
        "description": (
            "A team-based academic project developing a machine-learning "
            "cardiac risk classification system with a proposed IoT-based "
            "real-time monitoring architecture."
        ),
        "technologies": ["Python", "Scikit-learn", "Pandas", "NumPy", "FastAPI"],
        "status": "In Development",
        "github_url": (
            "https://github.com/aroy-data001/"
            "CardioWatch---Cardiac-Risk-Monitoring-System"
        ),
        "demo_url": None,
        "categories": ["machine-learning", "healthcare", "iot", "python"],
        "featured": True,
    },
]

PROJECTS_BY_ID = {project["id"]: project for project in PROJECTS}


def get_projects(project_ids=None, limit=5):
    """Return catalogue entries in catalogue order, optionally filtered by IDs."""
    if project_ids is None:
        selected = PROJECTS
    else:
        requested_ids = set(project_ids)
        selected = [p for p in PROJECTS if p["id"] in requested_ids]

    return selected[:max(0, min(limit, 5))]
