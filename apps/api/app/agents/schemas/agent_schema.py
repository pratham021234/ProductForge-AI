from typing import List, Optional
from pydantic import BaseModel

class AgentMetadata(BaseModel):
    """Metadata detailing an agent's characteristics and capabilities."""
    name: str
    description: str
    version: str = "1.0.0"
    dependencies: List[str] = []
    timeout_seconds: int = 60
    retries: int = 3
