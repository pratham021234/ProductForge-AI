import os
from qdrant_client import QdrantClient
from qdrant_client.http import models

# Use a local path for Qdrant storage if a URL is not provided.
QDRANT_URL = os.getenv("QDRANT_URL", None)
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY", None)
QDRANT_LOCAL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../qdrant_data")

if QDRANT_URL:
    client = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY)
else:
    # Ensure directory exists
    os.makedirs(QDRANT_LOCAL_PATH, exist_ok=True)
    client = QdrantClient(path=QDRANT_LOCAL_PATH)

from app.modules.knowledge_base.embeddings import EMBEDDING_DIM

COLLECTIONS = ["competitor_research", "market_research"]

def init_qdrant():
    """Initializes collections if they don't exist."""
    existing_collections = [coll.name for coll in client.get_collections().collections]
    
    for coll_name in COLLECTIONS:
        if coll_name not in existing_collections:
            client.create_collection(
                collection_name=coll_name,
                vectors_config=models.VectorParams(
                    size=EMBEDDING_DIM,
                    distance=models.Distance.COSINE
                )
            )

def get_qdrant_client():
    return client
