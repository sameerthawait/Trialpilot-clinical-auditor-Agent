import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    # App Settings
    APP_NAME: str = "TrialPilot API"
    ENV: str = "development"
    LOG_LEVEL: str = "INFO"
    
    # LLM Provider Configuration
    # Fallback default values allow the app to initialize even if keys are set via local mocks
    OPENAI_API_KEY: Optional[str] = None
    ANTHROPIC_API_KEY: Optional[str] = None
    GEMINI_API_KEY: Optional[str] = None
    DEFAULT_LLM_MODEL: str = "gpt-4o-mini"  # highly cost-efficient and solid structured outputs
    
    # Vector DB / Qdrant settings
    # If host is empty or ":memory:", we will run an in-memory client
    QDRANT_HOST: Optional[str] = ":memory:"
    QDRANT_PORT: int = 6333
    QDRANT_API_KEY: Optional[str] = None
    QDRANT_COLLECTION_PROTOCOL: str = "trial_protocols"
    QDRANT_COLLECTION_GUIDANCE: str = "fda_guidance"
    
    # Ingestion details
    CHUNK_SIZE: int = 1500
    CHUNK_OVERLAP: int = 300
    EMBEDDING_MODEL: str = "sentence-transformers/all-MiniLM-L6-v2"
    
    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
