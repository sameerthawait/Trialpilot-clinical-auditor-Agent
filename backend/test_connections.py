import sys
import logging
from dotenv import load_dotenv

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("TestDiagnostics")

# Load active .env variables
load_dotenv()

try:
    from app.config import settings
    from qdrant_client import QdrantClient
    
    logger.info("Initializing connection to Qdrant Cloud...")
    logger.info(f"Target Cluster: {settings.QDRANT_HOST}")
    
    # Connect
    if settings.QDRANT_HOST.startswith("http"):
        client = QdrantClient(url=settings.QDRANT_HOST, api_key=settings.QDRANT_API_KEY)
    else:
        client = QdrantClient(host=settings.QDRANT_HOST, port=settings.QDRANT_PORT, api_key=settings.QDRANT_API_KEY)
        
    # Query collections on their live cluster
    logger.info("Retrieving Qdrant cluster collections...")
    collections = client.get_collections()
    logger.info("==================================================")
    logger.info("✅ SUCCESS: Successfully authenticated and connected to Qdrant Cloud!")
    logger.info(f"Available Collections on Cluster: {collections.collections}")
    logger.info("==================================================")
    
except Exception as e:
    logger.error("==================================================")
    logger.error("❌ ERROR: Connection to Qdrant Cloud failed!")
    logger.error(f"Error details: {str(e)}")
    logger.error("==================================================")
    sys.exit(1)
