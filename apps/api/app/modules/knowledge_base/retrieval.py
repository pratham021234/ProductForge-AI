import json
from typing import List, Dict, Any
from uuid import UUID
import google.generativeai as genai
from qdrant_client.http import models

from app.modules.knowledge_base.qdrant import get_qdrant_client
from app.modules.knowledge_base.embeddings import generate_query_embedding

def search_knowledge_base(
    query: str, 
    project_id: UUID, 
    organization_id: UUID,
    limit: int = 5,
    collections: List[str] = ["competitor_research", "market_research"]
) -> List[Dict[str, Any]]:
    client = get_qdrant_client()
    query_vector = generate_query_embedding(query)
    
    # We must filter by project_id and organization_id for security
    filter_conditions = models.Filter(
        must=[
            models.FieldCondition(
                key="project_id",
                match=models.MatchValue(value=str(project_id))
            ),
            models.FieldCondition(
                key="organization_id",
                match=models.MatchValue(value=str(organization_id))
            )
        ]
    )
    
    all_results = []
    for collection in collections:
        results = client.search(
            collection_name=collection,
            query_vector=query_vector,
            query_filter=filter_conditions,
            limit=limit,
            with_payload=True
        )
        for r in results:
            all_results.append({
                "chunk_id": r.id,
                "document_id": r.payload.get("document_id"),
                "title": r.payload.get("source_title", "Unknown Document"),
                "document_type": r.payload.get("document_type", "Unknown"),
                "text": r.payload.get("text", ""),
                "score": r.score
            })
            
    # Sort cross-collection results by score descending and take top 'limit'
    all_results.sort(key=lambda x: x["score"], reverse=True)
    return all_results[:limit]


def generate_rag_answer(query: str, context_chunks: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Generates an answer using the provided context chunks, demanding citations."""
    
    if not context_chunks:
        return {
            "answer": "I don't have enough information in the knowledge base to answer that.",
            "citations": []
        }
    
    context_str = "CONTEXT:\n"
    for i, chunk in enumerate(context_chunks):
        context_str += f"--- Source [{i+1}] (Chunk ID: {chunk['chunk_id']}) ---\n"
        context_str += f"Document: {chunk['title']}\n"
        context_str += f"Text: {chunk['text']}\n\n"
        
    prompt = f"""You are a senior competitor intelligence analyst.
Answer the user's question using ONLY the provided context. If the answer is not contained in the context, say so.
You MUST provide citations for your claims by returning a structured JSON response.

{context_str}

USER QUESTION: {query}

Return your response strictly in the following JSON format without Markdown wrapping:
{{
  "answer": "Your detailed answer goes here.",
  "citations": [
    {{
      "chunk_id": "the chunk_id from the context used",
      "title": "the document title",
      "relevance_score": 0.95
    }}
  ]
}}
"""
    model = genai.GenerativeModel("gemini-2.5-flash")
    
    # We ask for JSON specifically to parse citations easily
    response = model.generate_content(prompt)
    
    try:
        response_text = response.text
        if response_text.startswith("```json"):
            response_text = response_text[7:-3]
        elif response_text.startswith("```"):
            response_text = response_text[3:-3]
            
        data = json.loads(response_text)
        
        # Hydrate citations with actual document IDs if possible
        hydrated_citations = []
        for cit in data.get("citations", []):
            chunk = next((c for c in context_chunks if str(c['chunk_id']) == str(cit.get('chunk_id'))), None)
            if chunk:
                hydrated_citations.append({
                    "document_id": chunk["document_id"],
                    "chunk_id": str(chunk["chunk_id"]),
                    "title": chunk["title"],
                    "relevance_score": cit.get("relevance_score", chunk["score"])
                })
                
        return {
            "answer": data.get("answer", "Error parsing answer."),
            "citations": hydrated_citations
        }
        
    except Exception as e:
        return {
            "answer": response.text,  # Fallback to raw text if JSON parse fails
            "citations": []
        }
