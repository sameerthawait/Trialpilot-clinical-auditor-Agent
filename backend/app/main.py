import logging
from fastapi import FastAPI, UploadFile, File, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any, List, Optional
from app.config import settings
from app.schemas.pydantic_models import ProtocolAuditReport, AuditStatus
from app.core.parser import VisualPDFParser
from app.core.vector_store import vector_store
from app.core.agents import audit_flow, AgentState

# Setup logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

# Initialize FastAPI App
app = FastAPI(
    title=settings.APP_NAME,
    version="0.1.0",
    description="TrialPilot API: Enterprise Clinical Protocol Auditor"
)

# Standard CORS Middleware for Web Interface connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Core FDA Guidelines to seed database automatically on boot
DEFAULT_FDA_GUIDELINES = [
    {
        "regulation_id": "21 CFR 50.20",
        "title": "General Requirements for Informed Consent and Cohort Diversity",
        "content": "All clinical protocols must demonstrate inclusive enrollment plans. Specifically, age-ceilings and exclusion filters (e.g. capping inclusion at 75) must be medically justified to ensure diverse demographic coverage representing target disease markets."
    },
    {
        "regulation_id": "FDA-2023-D-01",
        "title": "Hepatotoxicity Safety and Dosage Hold Requirements",
        "content": "In Phase III clinical studies, safety protocols must dictate holding or reducing drug dosage when patient liver enzyme levels (specifically AST or ALT levels) exceed 3x the Upper Limit of Normal (ULN). AST/ALT limits higher than 3x ULN represent high risk of liver failure."
    },
    {
        "regulation_id": "21 CFR 50.25",
        "title": "Elements of Informed Consent and Risk Analysis",
        "content": "Protocols must outline concrete risk analysis parameters detailing active monitoring of high-risk adverse events and baseline safety controls."
    }
]

@app.on_event("startup")
async def startup_event():
    """Initializes collections and seeds mock FDA guidelines on server boot."""
    logger.info("Initializing vector collections and seeding guidance index...")
    try:
        vector_store.setup_collections()
        vector_store.index_fda_guidance(DEFAULT_FDA_GUIDELINES)
        logger.info("Auto-seeding FDA guidelines complete.")
    except Exception as e:
        logger.error(f"Error seeding vector store: {str(e)}")

@app.get("/", tags=["Health"])
async def root():
    return {
        "status": "healthy",
        "application": settings.APP_NAME,
        "environment": settings.ENV,
        "encoder_loaded": vector_store._encoder is not None
    }

@app.post("/api/seed", tags=["Database"])
async def seed_database(guidances: Optional[List[Dict[str, Any]]] = None):
    """Explicitly seeds custom FDA guidelines into the vector store."""
    data_to_seed = guidances or DEFAULT_FDA_GUIDELINES
    try:
        vector_store.index_fda_guidance(data_to_seed)
        return {"status": "success", "seeded_count": len(data_to_seed)}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Seeding failed: {str(e)}"
        )

@app.post("/api/audit", response_model=ProtocolAuditReport, tags=["Audit Pipeline"])
async def audit_protocol(file: UploadFile = File(...)):
    """
    Ingests, parses, indexes, and audits an uploaded Clinical Trial Protocol PDF document.
    Runs layout-aware Visual PDF Parser -> Indexer -> LangGraph Auditor.
    """
    # 1. Validate file extension
    if not file.filename.endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Only clinical PDF protocol manuals are accepted."
        )
        
    try:
        logger.info(f"Received file for audit: {file.filename}")
        file_bytes = await file.read()
        
        # 2. Layout-aware Document Parsing
        logger.info("Stage 1: Parsing visual PDF elements...")
        chunks = VisualPDFParser.parse_pdf(file_bytes)
        
        if not chunks:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Failed to extract structural paragraphs from the provided PDF."
            )
            
        # 3. Vector Database Indexing
        logger.info("Stage 2: Indexing text and tables in Qdrant store...")
        vector_store.clear_protocol_store()
        vector_store.index_protocol_chunks(chunks)
        
        # Consolidate raw text as general prompt context
        # In full production systems, agents retrieve specific slices semantically.
        # To establish a solid prototype foundation, we feed the layout parser paragraphs.
        full_document_text = "\n\n".join([c.content for c in chunks])
        
        # 4. Agent State Machine Execution (LangGraph)
        logger.info("Stage 3: Triggering compiled LangGraph compliance audit workflow...")
        initial_state: AgentState = {
            "raw_document_text": full_document_text,
            "uploaded_files_pages": len(set(c.page_number for c in chunks)),
            "extracted_metadata": None,
            "compliance_findings": [],
            "compliance_score": 100,
            "executive_summary": "",
            "status": AuditStatus.APPROVED,
            "errors": [],
            "loop_count": 0,
            "logs": ["Upload and ingestion finalized successfully."]
        }
        
        final_state = audit_flow.invoke(initial_state)
        
        # Handle exceptions inside the state graph execution
        if final_state.get("errors"):
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Audit graph execution failed: {'; '.join(final_state['errors'])}"
            )
            
        # 5. Build and serialize final Protocol Audit Report response
        report = ProtocolAuditReport(
            protocol_metadata=final_state["extracted_metadata"],
            compliance_findings=final_state["compliance_findings"],
            compliance_score=final_state["compliance_score"],
            status=final_state["status"],
            executive_summary=final_state["executive_summary"]
        )
        
        logger.info(f"Audit completed. Compliance Score: {report.compliance_score}/100. Status: {report.status.value}")
        return report
        
    except Exception as e:
        logger.error(f"Failed to audit clinical protocol: {str(e)}", exc_info=True)
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to execute audit pipeline: {str(e)}"
        )
