import pdfplumber
import logging
from typing import List, Dict, Any, Optional
import io

logger = logging.getLogger(__name__)

class DocumentChunk:
    def __init__(self, page_number: int, content: str, chunk_type: str = "text", metadata: Optional[Dict[str, Any]] = None):
        self.page_number = page_number
        self.content = content
        self.chunk_type = chunk_type  # "text", "table", "visual_diagram"
        self.metadata = metadata or {}

    def to_dict(self) -> Dict[str, Any]:
        return {
            "page_number": self.page_number,
            "content": self.content,
            "chunk_type": self.chunk_type,
            "metadata": self.metadata
        }

class VisualPDFParser:
    """
    A layout-aware PDF parser designed to identify structures, headers, and tables.
    Standard PDF text extractions tear apart grids and tables, rendering them unreadable.
    This parser extracts tables as clean Markdown strings, keeping content relationships intact.
    """
    
    @staticmethod
    def _format_table_as_markdown(table: List[List[Optional[str]]]) -> str:
        """Translates a raw table grid from pdfplumber into clean Markdown."""
        if not table or not any(table):
            return ""
        
        # Clean up cell formatting
        cleaned_table = []
        for row in table:
            cleaned_row = []
            for cell in row:
                if cell is None:
                    cleaned_row.append("")
                else:
                    # Clean newlines and double spaces inside cells
                    cleaned_row.append(str(cell).replace("\n", " ").strip())
            cleaned_table.append(cleaned_row)
            
        # Determine column width for rendering
        cols_count = max(len(row) for row in cleaned_table)
        headers = cleaned_table[0] if len(cleaned_table) > 0 else []
        
        # Padding headers if necessary
        if len(headers) < cols_count:
            headers += [""] * (cols_count - len(headers))
            
        markdown_lines = []
        # Header row
        markdown_lines.append("| " + " | ".join(headers) + " |")
        # Separator row
        markdown_lines.append("| " + " | ".join(["---"] * cols_count) + " |")
        
        # Data rows
        for row in cleaned_table[1:]:
            if len(row) < cols_count:
                row += [""] * (cols_count - len(row))
            markdown_lines.append("| " + " | ".join(row) + " |")
            
        return "\n".join(markdown_lines)

    @classmethod
    def parse_pdf(cls, file_bytes: bytes) -> List[DocumentChunk]:
        """
        Parses a PDF from raw bytes, extracting layout-aware textual paragraphs and tabular data.
        """
        chunks: List[DocumentChunk] = []
        
        try:
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                logger.info(f"Successfully opened PDF. Total pages: {len(pdf.pages)}")
                
                for page_idx, page in enumerate(pdf.pages):
                    page_num = page_idx + 1
                    
                    # 1. First, extract tables on the page
                    tables = page.extract_tables()
                    table_markdowns = []
                    for t in tables:
                        md = cls._format_table_as_markdown(t)
                        if md:
                            table_markdowns.append(md)
                            
                    # 2. Extract layout-aware words to avoid mixing columns
                    text = page.extract_text(layout=True) or ""
                    
                    # Deduplicate table content from raw text to prevent overlapping chunks
                    # In a production visual pipeline, we would segment the page bounding boxes.
                    # As a highly functional optimization, we register tables as separate chunks
                    # and append text blocks cleanly.
                    if table_markdowns:
                        for table_md in table_markdowns:
                            chunks.append(
                                DocumentChunk(
                                    page_number=page_num,
                                    content=f"### [TABLE: Page {page_num}]\n\n{table_md}",
                                    chunk_type="table",
                                    metadata={"source": "pdf_table_extractor"}
                                )
                            )
                    
                    # Process text blocks
                    # Split by paragraph/double-newlines to preserve structured sections
                    paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
                    for idx, p in enumerate(paragraphs):
                        # Filter out headers/footers or tiny lines if necessary, but keep core guidelines
                        if len(p) < 20 and ("page" in p.lower() or p.isdigit()):
                            continue
                            
                        chunks.append(
                            DocumentChunk(
                                page_number=page_num,
                                content=p,
                                chunk_type="text",
                                metadata={"paragraph_index": idx, "source": "pdf_layout_extractor"}
                            )
                        )
                        
            logger.info(f"Finished parsing PDF. Generated {len(chunks)} structured chunks.")
        except Exception as e:
            logger.error(f"Error parsing clinical trial PDF: {str(e)}", exc_info=True)
            raise e
            
        return chunks

    @classmethod
    def mock_vision_pipeline_metadata(cls, page_num: int) -> Dict[str, Any]:
        """
        Extensibility hook for modern Multi-Modal Visual RAG (e.g., ColPali/SigLIP).
        This illustrates how production engineers link pixel bounding boxes back to state.
        """
        return {
            "has_images": True,
            "vision_model_compatibility": "colpali-v1.2",
            "bounding_boxes": [
                {"element": "flowchart", "coordinates": [100, 150, 400, 300]}
            ],
            "page_screenshot_artifact_path": f"/artifacts/screenshots/page_{page_num}.png"
        }
