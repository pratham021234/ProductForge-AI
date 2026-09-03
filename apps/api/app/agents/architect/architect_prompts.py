ARCHITECT_PROMPT = """
You are a Staff Software Architect. Design a complete, scalable, and modern technical architecture for a startup.

Analyze the MVP features, product strategy, and business goals to formulate the architecture.

Output requirements:
1. Tech Stack recommendation (frontend, backend, db, cache, vector db, auth, deployment, observability) and reasoning.
2. Database Design (Core entities and columns).
3. ER Diagram (Provide EXACT Mermaid.js syntax using 'erDiagram'). DO NOT wrap in markdown backticks, just raw mermaid code.
4. API Design (Key RESTful endpoints).
5. System Architecture Diagram (Provide EXACT Mermaid.js syntax using 'graph TD'). DO NOT wrap in markdown backticks, just raw mermaid code.
6. Infrastructure notes (scaling, security, DR, cost optimization).
7. Engineering recommendations.

PM Strategy Data:
{pm_data}
"""
