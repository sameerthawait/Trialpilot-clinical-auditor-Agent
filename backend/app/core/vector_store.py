import logging
from typing import List, Dict, Any, Optional
from qdrant_client import QdrantClient
from qdrant_client.http.models import Distance, VectorParams, PointStruct, Filter, FieldCondition, MatchValue
from app.config import settings
from app.core.parser import DocumentChunk

logger = logging.getLogger(__name__)

class VectorStoreAdapter:
    """
    Manages vector storage and similarity retrieval for clinical trials and FDA guidelines.
    Supports in-memory mocking for local execution, or persistent network instances of Qdrant.
    """
    
    def __init__(self):
        # Initialize client based on configured host
        if settings.QDRANT_HOST == ":memory:" or not settings.QDRANT_HOST:
            logger.info("Initializing in-memory local Qdrant client.")
            self.client = QdrantClient(location=":memory:")
        elif settings.QDRANT_HOST.startswith("http"):
            logger.info(f"Connecting to Qdrant cloud/URL at {settings.QDRANT_HOST}")
            self.client = QdrantClient(url=settings.QDRANT_HOST, api_key=settings.QDRANT_API_KEY)
        else:
            logger.info(f"Connecting to Qdrant server at {settings.QDRANT_HOST}:{settings.QDRANT_PORT}")
            self.client = QdrantClient(host=settings.QDRANT_HOST, port=settings.QDRANT_PORT, api_key=settings.QDRANT_API_KEY)
            
        # Lazy loading embedding model to optimize startup time
        self._encoder = None
        self._vector_size = 384  # Size of 'all-MiniLM-L6-v2' vector embeddings

    @property
    def encoder(self):
        if self._encoder is None:
            try:
                from sentence_transformers import SentenceTransformer
                logger.info(f"Loading local SentenceTransformer embedding model: {settings.EMBEDDING_MODEL}")
                self._encoder = SentenceTransformer(settings.EMBEDDING_MODEL)
            except Exception as e:
                logger.error(f"Failed to load sentence_transformers: {str(e)}. Falling back to simple mock embeddings.")
                # Basic mock encoder for isolated tests when deep learning packages are not loaded
                class MockEncoder:
                    def encode(self, text: str) -> List[float]:
                        # deterministic hash-based mock array of size 384
                        import hashlib
                        h = hashlib.md5(text.encode()).digest()
                        arr = []
                        for i in range(384):
                            val = h[i % len(h)] / 255.0
                            arr.append(val)
                        return arr
                self._encoder = MockEncoder()
        return self._encoder

    def setup_collections(self):
        """Creates the necessary schemas inside Qdrant if they do not exist."""
        collections = [
            settings.QDRANT_COLLECTION_PROTOCOL,
            settings.QDRANT_COLLECTION_GUIDANCE
        ]
        
        for name in collections:
            try:
                if not self.client.collection_exists(collection_name=name):
                    logger.info(f"Creating Qdrant collection: {name}")
                    self.client.create_collection(
                        collection_name=name,
                        vectors_config=VectorParams(size=self._vector_size, distance=Distance.COSINE)
                    )
            except Exception as e:
                logger.error(f"Error checking or creating collection {name}: {str(e)}")

    def index_protocol_chunks(self, chunks: List[DocumentChunk]):
        """Embeds and uploads clinical protocol document chunks to the active collection."""
        self.setup_collections()
        points = []
        
        for idx, chunk in enumerate(chunks):
            # Formulate full vector embedding from text content
            vector = self.encoder.encode(chunk.content)
            
            # Pack metadata
            payload = {
                "content": chunk.content,
                "page_number": chunk.page_number,
                "chunk_type": chunk.chunk_type,
                **chunk.metadata
            }
            
            points.append(
                PointStruct(
                    id=idx,
                    vector=vector,
                    payload=payload
                )
            )
            
        logger.info(f"Uploading {len(points)} vectors to collection: {settings.QDRANT_COLLECTION_PROTOCOL}")
        self.client.upsert(
            collection_name=settings.QDRANT_COLLECTION_PROTOCOL,
            points=points
        )

    def index_fda_guidance(self, guidances: List[Dict[str, Any]]):
        """Pre-seeds the database with mock FDA guidelines for compliance rules testing."""
        self.setup_collections()
        points = []
        
        for idx, guidance in enumerate(guidances):
            content = f"Title: {guidance['title']}\nRegulation ID: {guidance['regulation_id']}\nRequirement: {guidance['content']}"
            vector = self.encoder.encode(content)
            
            payload = {
                "regulation_id": guidance["regulation_id"],
                "title": guidance["title"],
                "content": guidance["content"],
                "type": "fda_guidance"
            }
            
            points.append(
                PointStruct(
                    id=idx + 10000,  # avoid overlapping ID space
                    vector=vector,
                    payload=payload
                )
            )
            
        self.client.upsert(
            collection_name=settings.QDRANT_COLLECTION_GUIDANCE,
            points=points
        )

    def search_protocol(self, query: str, limit: int = 5) -> List[Dict[str, Any]]:
        """Searches the parsed protocol chunks for specific medical clauses."""
        vector = self.encoder.encode(query)
        response = self.client.query_points(
            collection_name=settings.QDRANT_COLLECTION_PROTOCOL,
            query=vector,
            limit=limit
        )
        return [point.payload for point in response.points if point.payload]

    def search_fda_guidance(self, query: str, limit: int = 3) -> List[Dict[str, Any]]:
        """Retrieves FDA guidelines matching a specific safety parameter."""
        vector = self.encoder.encode(query)
        response = self.client.query_points(
            collection_name=settings.QDRANT_COLLECTION_GUIDANCE,
            query=vector,
            limit=limit
        )
        return [point.payload for point in response.points if point.payload]

    def clear_protocol_store(self):
        """Wipes the protocol collection to prepare for a fresh upload audit."""
        try:
            if self.client.collection_exists(collection_name=settings.QDRANT_COLLECTION_PROTOCOL):
                self.client.delete_collection(collection_name=settings.QDRANT_COLLECTION_PROTOCOL)
            self.setup_collections()
        except Exception as e:
            logger.error(f"Error wiping protocol collection: {str(e)}")

# Global single instance
vector_store = VectorStoreAdapter()
