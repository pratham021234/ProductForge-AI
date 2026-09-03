import re
from typing import List

def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
    """
    Splits text into chunks of roughly `chunk_size` characters with `overlap`.
    Uses a simple character-based chunking with word boundary awareness.
    """
    # Clean text first
    text = re.sub(r'\s+', ' ', text).strip()
    
    if not text:
        return []
        
    chunks = []
    start = 0
    
    while start < len(text):
        end = start + chunk_size
        
        # If this isn't the last chunk, try to find a natural break (space, period, etc.)
        if end < len(text):
            # Look for a space near the end boundary to avoid splitting words
            while end > start and text[end] not in (' ', '\n', '.', '!', '?'):
                end -= 1
            
            # If no space found, just hard split
            if end == start:
                end = start + chunk_size
                
        chunks.append(text[start:end].strip())
        
        # Advance by chunk_size - overlap, ensuring we actually move forward
        start = end - overlap
        if start <= 0 or end >= len(text):
            break
            
    return chunks
