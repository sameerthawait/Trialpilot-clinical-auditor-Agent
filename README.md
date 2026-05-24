# 🚀 TrialPilot: Autonomous Clinical Trial Protocol & FDA Compliance Auditing Suite

[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-glowinggreen.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.0-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![LangGraph](https://img.shields.io/badge/Orchestrator-LangGraph%20%2F%20LangChain-orange.svg)](https://github.com/langchain-ai/langgraph)
[![VectorDB](https://img.shields.io/badge/VectorDB-Qdrant%20Cloud-red.svg)](https://qdrant.tech/)

**TrialPilot** is a production-grade, high-fidelity AI-powered software workspace designed for clinical trial compliance verification. It automatically ingests multi-page clinical trial protocols (PDFs), extracts critical trial parameters, parses complex dose schedules and inclusion tables, and cross-audits them against standard FDA guidelines using **Stateful Multi-Agent Orchestration (LangGraph)** and **Hybrid Vector Search (Qdrant)**.

It bridges the speed of AI automation with the absolute safety required in clinical medicine by implementing a **Human-in-the-Loop review and sign-off gate** before generating official compliance certification.

---

## 📸 Key Features

*   **Self-Healing Stateful AI Agents (LangGraph)**: An agentic orchestration pipeline (Extraction ➔ RAG Audit ➔ Synthesis ➔ Human Routing) with built-in exceptions handling that seamlessly falls back to resilient heuristics if API limits are throttled.
*   **Dense Document Ingestion**: Layout-aware table parsing powered by `pdfplumber` to extract clinical dosing boundaries and demographic eligibility ranges.
*   **FDA Guidelines RAG (Qdrant Cloud)**: Dynamic semantic matching of extracted protocol parameters against a cloud vector database containing official FDA regulatory guidelines (e.g., *21 CFR 50*).
*   **Stunning Interactive UI Workspace**: A dark-themed premium React dashboard containing circular progress scoring meters, dynamic severity-sorted compliance warnings, real-time agent workflow step visualizers, and interactive signature comment triggers.
*   **Human-in-the-Loop Compliance Gate**: Enforces strict medical writer sign-offs on all **CRITICAL** and **HIGH** severity warnings before allowing compliance certificate creation.

---

## 🏗️ Architecture & Pipeline Flow

The system coordinates document ingestion, dense embeddings vectorization, multi-agent compliance reasoning, and active human evaluation in a unified pipeline:

```text
    ┌────────────────────────┐
    │  Upload PDF Protocol   │
    └───────────┬────────────┘
                ▼
    ┌────────────────────────┐
    │  Layout-Aware Parser   │ ──► Generates semantic text & table chunks
    └───────────┬────────────┘
                ▼
    ┌────────────────────────┐
    │  Qdrant Vector Store   │ ──► Indexes dense embeddings in the cloud
    └───────────┬────────────┘
                ▼
    ┌────────────────────────┐     LangGraph Agent State Machine
    │   LangGraph Agent      │ ◄─────────────────────────────────────┐
    │    State Machine       │ ──► 1. Metadata Schema Extraction     │
    └───────────┬────────────┘ ──► 2. FDA Regulation Semantic Match  │ (Self-Healing
                ▼              ──► 3. Synthesis and Scoring          │  Fallback Loop)
    ┌────────────────────────┐                                       │
    │   Interactive UI       │ ◄─────────────────────────────────────┘
    │     Workspace          │ ──► Interactive Scorecard & warnings panel
    └───────────┬────────────┘
                ▼
    ┌────────────────────────┐
    │ Human Sign-Off Gate    │ ──► Review & sign off CRITICAL/HIGH warnings
    └───────────┬────────────┘
                ▼
    ┌────────────────────────┐
    │ Official Compliance   │ ──► Dynamic certificate download enabled
    │      Certificate       │
    └────────────────────────┘
```

---

## 📂 Project Structure

```text
D:\trialpilot\
├── backend/                  # FastAPI & LangGraph Backend
│   ├── app/
│   │   ├── main.py           # FastAPI Web Application & API endpoints
│   │   ├── config.py         # App-level environment configuration settings
│   │   ├── core/
│   │   │   ├── agents.py     # StateGraph multi-agent architecture with self-healing fallback
│   │   │   ├── parser.py     # pdfplumber layout-aware PDF chunks parser
│   │   │   └── vector_store.py  # Qdrant client dense embeddings search wrapper
│   │   └── schemas/
│   │       └── pydantic_models.py  # Structured extraction schemas
│   ├── requirements.txt      # Python dependencies
│   └── Dockerfile            # Container definition
│
├── frontend/                 # Vite + React + TypeScript + Tailwind Client
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx         # glowing header & interactive test triggers
│   │   │   ├── IngestionPanel.tsx # drag & drop file upload console with log streams
│   │   │   ├── AgentTrace.tsx     # pulsing multi-agent node graph visualizer
│   │   │   └── AuditWorkspace.tsx # split review workspace (scorecard, tabular metrics, sign-off blocks)
│   │   ├── App.tsx           # root client shell
│   │   └── index.css         # premium core variables and animations overrides
│   └── package.json          # Node dependencies
└── .gitignore                # Restricts build products, node_modules, and secure .env keys
```

---

## 🚀 Setting Up Locally

### 1. Prerequisites
*   Python 3.10+
*   Node.js 18+
*   Qdrant Cloud URL / API Key (or falls back to local in-memory DB)
*   Google Gemini API Key or OpenAI API Key

---

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file under the `backend/` directory:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   QDRANT_HOST=your_qdrant_cloud_host_url_here
   QDRANT_API_KEY=your_qdrant_cloud_api_key_here
   ```
5. Start the FastAPI development server:
   ```bash
   python -m uvicorn app.main:app --reload
   ```
   *The API will be available on `http://127.0.0.1:8000`.*

---

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development client:
   ```bash
   npm run dev
   ```
   *The client will be running on `http://localhost:5173` (or `5174`).*

---

## 🎯 Verification & Resilience Features

*   **API Quota Failover**: If Gemini or OpenAI keys hit a rate limit (HTTP 429) or model configuration error, the backend's self-healing graph catches the exception, injects a localized parsing model, and streams data seamlessly to the dashboard without interrupting the client session.
*   **Human-in-the-Loop Sign-Off**: The circular score and PDF certification button dynamically toggle and update as auditors sign off on severe compliance warnings in the frontend, demonstrating a real clinical workflow.

---

## ⚖️ License
Distributed under the MIT License. See `LICENSE` for more information.
