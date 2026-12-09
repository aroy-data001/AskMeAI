# AskMeAI — AI-Powered Interactive Portfolio

<p align="center"><strong>One link. One conversation. Everything about the candidate.</strong></p>

<p align="center"><a href="https://askmeai-aroy.app">Live Application</a> · <a href="https://github.com/aroy-data001/AskMeAI">GitHub Repository</a></p>

AskMeAI is an AI-powered portfolio assistant that helps recruiters, HR professionals, and interviewers explore a candidate's professional profile through natural-language conversations.

Visitors can ask about education, skills, experience, and projects. AskMeAI responds using resume and supporting profile knowledge, streams its answers, and presents relevant projects as structured, clickable cards. It also includes a job-description matching workflow.

---

## Features

### AI portfolio conversations
- Natural-language Q&A about education, technical skills, experience, projects, and career interests.
- Resume-based context, supplemented by a separate knowledge source for behavioural and HR-style questions.
- Conversation history maintained per session by the backend.
- Token-by-token response streaming from Groq through FastAPI to the React client.

### Structured project discovery
- A deterministic project catalogue stores verified project descriptions, technologies, statuses, and repository/demo URLs.
- Keyword-based retrieval selects relevant projects for a recruiter's query.
- The backend sends project metadata as a separate event in the chat stream.
- React renders responsive project cards with technology tags and direct repository/demo links.
- Project URLs come from the catalogue, not from LLM-generated text.

### Resume–job description matching
- Accepts a job description through the matching interface.
- Extracts job requirements into structured data.
- Evaluates the candidate profile against the extracted requirements.
- Returns a structured result with a match score, verdict, matching skills, missing skills, relevant experience/projects, and suitability analysis.

*The match score is an LLM-generated evaluation and should be treated as an indicative assessment, not an objective hiring decision.*

### Deployment
- React frontend deployed on Vercel.
- FastAPI backend deployed on Render.
- Configurable CORS origins and frontend API base URL.

## Live Application

**[Open AskMeAI](https://askmeai-aroy.app)**

---

## Application Screenshots

### Landing page
![AskMeAI Landing Page](images/landing-page.png)

### AI portfolio chat
![AskMeAI Chatbot](images/chat-ai.png)

### Job description matching
![AskMeAI Job Matching](images/JD-match.png)

### Architecture
![AskMeAI Architecture](images/mermaid-diagram.png)

---

## Technology Stack

| Layer | Technologies | Responsibility |
|---|---|---|
| Backend | Python, FastAPI, Uvicorn | API endpoints and request handling |
| LLM | Groq API, openai/gpt-oss-20b | Conversational responses and profile evaluation |
| Data validation | Pydantic | Structured request and response schemas |
| Resume processing | PyPDF | PDF text extraction |
| Configuration | python-dotenv | Environment variable loading |
| Frontend | React, TypeScript, Vite | User interface and routing |
| Styling | Tailwind CSS | Responsive interface styling |
| Streaming | FastAPI StreamingResponse, Fetch ReadableStream | NDJSON event streaming |
| Hosting | Render, Vercel | Backend and frontend deployment |

---

## System Design

The application separates LLM-generated conversation from deterministic project metadata.

```text
                         Recruiter
                             |
                             v
                     React + TypeScript
                             |
                   POST /chat (NDJSON)
                             |
                             v
                       FastAPI API
                             |
              +--------------+--------------+
              |                             |
              v                             v
       Chat / LLM Handler            Project Catalogue
              |                      (verified metadata)
              v                             |
           Groq API                         |
              |                             |
              +--------------+--------------+
                             |
                     NDJSON event stream
                             |
              +--------------+--------------+
              |                             |
              v                             v
       Streamed text reply             Project metadata
              |                             |
              v                             v
       Chat message UI                 Project cards


       Recruiter Job Description
                    |
                    v
                POST /match
                    |
                    v
          JD extraction + evaluation
                    |
                    v
           Structured JSON response
                    |
                    v
             Match results UI
```

### Chat streaming protocol

The POST /chat endpoint returns newline-delimited JSON (NDJSON). Events include:

| Event | Purpose |
|---|---|
| session | Provides the conversation session ID |
| projects | Supplies relevant project cards from the trusted catalogue, when applicable |
| token | Carries a generated text chunk |
| done | Marks successful completion |
| error | Reports a response-generation error |

The frontend reads the response body as a stream, parses each event, updates the assistant message incrementally, and attaches project metadata to the same message.

### Project catalogue design

Project details are maintained in **app/data/projects.py**. The catalogue is the source of truth for project names, descriptions, technologies, development status, and links.

The retrieval function selects catalogue entries based on terms in the recruiter's query. The LLM is separately instructed to use the same verified catalogue when discussing projects. This separation reduces the risk of fabricated project names, links, or completion claims.

---

## Portfolio Projects Shown in AskMeAI

| Project | Focus | Status |
|---|---|---|
| [AskMeAI](https://github.com/aroy-data001/AskMeAI) | AI portfolio assistant, FastAPI, Groq, React | Deployed |
| [Resume Parser & Job Match Evaluator](https://github.com/aroy-data001/resume-parser) | Resume extraction, structured parsing, LLM-based evaluation | CLI implementation |
| [Data Warehouse](https://github.com/aroy-data001/Data-Warehousing) | SQL Server, Bronze/Silver/Gold layers, dimensional modelling | Implemented |
| [Sales Analytics](https://github.com/aroy-data001/Data-analysis-warehousing) | SQL analytics and reporting | Analytics repository |
| [CardioWatch](https://github.com/aroy-data001/CardioWatch---Cardiac-Risk-Monitoring-System) | Cardiac risk classification and proposed IoT monitoring architecture | In development |

---

## Repository Structure

```text
AskMeAI/
├── app/
│   ├── core/
│   │   ├── chat_handler.py
│   │   ├── client.py
│   │   ├── intent_search.py
│   │   └── user_intent_check.py
│   ├── data/
│   │   └── projects.py
│   ├── routes/
│   │   └── chats.py
│   ├── schemas/
│   │   ├── job_schema.py
│   │   └── resume_schema.py
│   ├── services/
│   │   ├── knowledge_service.py
│   │   ├── resume_format.py
│   │   └── resume_parse.py
│   └── pyproject.toml
├── data/
│   ├── Arkapravo_Roy_AI_GenAI_Resume.pdf
│   └── soft_questions.md
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── config/
│   │   ├── hooks/
│   │   └── pages/
│   ├── package.json
│   └── vite.config.ts
├── images/
├── requirements.txt
└── README.md
```

---

## Run Locally

### Prerequisites
- Python 3.14 or later, as specified by the backend project configuration.
- Node.js and npm.
- A Groq API key.

### 1. Clone the repository

```bash
git clone https://github.com/aroy-data001/AskMeAI.git
cd AskMeAI
```

### 2. Configure the backend

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Linux/macOS:

```bash
source .venv/bin/activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Create a root-level .env file:

```env
groq_api_key=YOUR_GROQ_API_KEY
CORS_ORIGINS=http://localhost:5173
```

Do not commit your API key or other secrets.

The backend loads the configured resume and supporting knowledge files from the data/ directory. Keep the required files in place.

Start the API from the repository root:

```bash
uvicorn app.routes.chats:app --reload
```

The API is available at http://127.0.0.1:8000.

### 3. Configure the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create frontend/.env.local:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend development server:

```bash
npm run dev
```

Vite will print the local frontend URL, usually http://localhost:5173.

For a production build:

```bash
npm run build
```

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Backend health response |
| POST | /chat | Streams chat events and relevant project metadata as NDJSON |
| POST | /match | Returns a structured job-description matching result as JSON |

### Example chat request

```json
{
  "session_id": null,
  "message": "Show me your data engineering projects"
}
```

The first response creates a session ID. Send that ID with subsequent requests to continue the same conversation.

### Example job-match request

```json
{
  "job_description": "Looking for a Python developer with SQL and API development experience..."
}
```

---

## Engineering Concepts Practiced

- Integrating an LLM through a provider API.
- Designing system prompts and grounding model responses in supplied knowledge.
- Extracting and structuring PDF resume content.
- Using Pydantic models for structured data.
- Building REST APIs with FastAPI.
- Managing conversation state using session identifiers.
- Streaming LLM output using NDJSON and browser streams.
- Separating deterministic application data from probabilistic LLM output.
- Building keyword-based retrieval over a structured project catalogue.
- Connecting a React/TypeScript frontend to a Python backend.
- Managing environment variables, CORS, and deployment configuration.

---

## Current Limitations

- Project discovery currently uses keyword-based matching; it is not semantic search or a vector database.
- Conversation history is held in backend memory and is not persistent across server restarts.
- Job matching is an LLM-based evaluation and may vary between runs.
- Resume extraction uses PDF text extraction; scanned documents requiring OCR are not covered by the current workflow.
- The backend requires the configured resume and supporting knowledge files.

---

## Roadmap

- [x] Integrate Groq API for LLM responses.
- [x] Extract and structure resume information.
- [x] Build a resume-grounded conversational assistant.
- [x] Add FastAPI chat and job-matching endpoints.
- [x] Stream chat responses to the frontend.
- [x] Maintain session-based conversation history.
- [x] Add structured project catalogue and relevant project cards.
- [x] Deploy frontend and backend.
- [ ] Add persistent conversation storage.
- [ ] Improve project retrieval beyond keyword matching.
- [ ] Add automated tests for API routes, retrieval, and stream parsing.
- [ ] Improve evaluation consistency and observability for job matching.

---

## About

**Arkapravo Roy**  
Computer Science and Engineering student at Government College of Engineering and Ceramic Technology (GCECT).

Interested in AI Engineering, Applied AI, Backend Development, and Data Engineering.

AskMeAI is a practical AI Engineering portfolio project focused on understanding how LLM APIs, structured data, backend services, streaming, and frontend applications work together.

## Feedback

This is a personal portfolio and learning project. Suggestions and technical feedback are welcome.
