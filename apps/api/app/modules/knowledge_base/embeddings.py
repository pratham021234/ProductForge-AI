import os
import google.generativeai as genai
from tenacity import retry, wait_exponential, stop_after_attempt

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

# The default dimensionality for models/text-embedding-004 is 768
EMBEDDING_DIM = 768

@retry(wait=wait_exponential(multiplier=1, min=4, max=10), stop=stop_after_attempt(3))
def generate_embedding(text: str) -> list[float]:
    """Generates an embedding for a single string using Gemini."""
    if not text:
        return [0.0] * EMBEDDING_DIM
        
    result = genai.embed_content(
        model="models/text-embedding-004",
        content=text,
        task_type="retrieval_document"
    )
    return result['embedding']

@retry(wait=wait_exponential(multiplier=1, min=4, max=10), stop=stop_after_attempt(3))
def generate_query_embedding(text: str) -> list[float]:
    """Generates an embedding for a search query using Gemini."""
    if not text:
        return [0.0] * EMBEDDING_DIM
        
    result = genai.embed_content(
        model="models/text-embedding-004",
        content=text,
        task_type="retrieval_query"
    )
    return result['embedding']
