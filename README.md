# TrialPilot Workspace

This directory contains the production-grade source code for **TrialPilot: Autonomous Clinical Trial Protocol & FDA Compliance Auditing Agent**.

## Project Layout

```
D:\trialpilot\
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 # FastAPI Web App
│   │   ├── config.py               # Global Configuration
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── agents.py           # LangGraph state machine & multi-agent routing
│   │   │   ├── parser.py           # Layout-aware document PDF parser
│   │   │   ├── vector_store.py     # Qdrant adapter & hybrid retrieval engine
│   │   │   └── eval.py             # Evaluation assertion suite (Ragas harness)
│   │   └── schemas/
│   │       ├── __init__.py
│   │       └── pydantic_models.py  # Strict schemas for clinical extraction
│   └── pyproject.toml              # Dependency definition
└── README.md
```

## Setup & Running

1. **Virtual Environment**:
   Initialize and install dependencies:
   ```bash
   cd backend
   pip install .
   ```
2. **Environment Variables**:
   Create a `.env` file under `backend/` and configure:
   - `OPENAI_API_KEY` (or `ANTHROPIC_API_KEY`)
   - `QDRANT_HOST` (defaults to local in-memory store if blank)
3. **Execution**:
   Start the FastAPI backend server:
   ```bash
   uvicorn app.main:app --reload
   ```
