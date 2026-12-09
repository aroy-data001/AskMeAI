// Mirrors the FastAPI/Pydantic schemas and streaming chat events.
export interface ChatRequest { session_id: string | null; message: string }
export interface ChatResponse { session_id: string; message: string }

export interface PortfolioProject {
  id: string;
  name: string;
  category: string;
  description: string;
  technologies: string[];
  status: string;
  github_url: string;
  demo_url: string | null;
  related_urls?: { label: string; url: string }[];
}

export interface RelevantProject { name: string; relevance: string }
export interface JDEvaluation {
  matching_skills: string[]; missing_skills: string[]; relevant_experience: string[];
  relevant_projects: RelevantProject[]; education_compatibility: string; overall_suitability: string;
}
export interface JDMatchResponse { match_score: number; verdict: string; evaluation: JDEvaluation }
