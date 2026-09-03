import json
import logging
from typing import Dict, Any
from app.services.gemini_provider import GeminiProvider

logger = logging.getLogger(__name__)

class Module6ArchitectureSchemaAgent:
    def __init__(self):
        self.llm = GeminiProvider()

    def _build_prompt(self, context_data: Dict[str, Any]) -> str:
        prompt = f"""
You are a Senior Database Architect and PostgreSQL Expert.
Your task is to analyze the provided project context and generate a complete, normalized, production-ready relational database schema.

# Project Context
{json.dumps(context_data, indent=2)}

# Objective
1. Identify all core domain entities (e.g., users, organizations, leads, etc.).
2. Generate the necessary tables, columns, and relationships (target ~3NF).
3. Use appropriate PostgreSQL native types (UUID, VARCHAR, TIMESTAMP, JSONB, etc.).
4. Add necessary indexes (e.g., on foreign keys or frequently queried fields).
5. Prefer UUID primary keys.

# Constraints
- Ensure referential integrity (Foreign Keys).
- If the project requires multi-tenancy (e.g., SaaS), ensure tenant isolation (e.g., `organization_id` on relevant tables).
- The output MUST be strictly structured JSON matching the format below. Do NOT output raw SQL. Do NOT output markdown text outside the JSON block.

# Output Format
Return the output STRICTLY as a JSON object matching this schema:
{{
  "database_engine": "postgresql",
  "schema_version": "1.0",
  "tables": [
    {{
      "name": "string (plural, e.g., 'users')",
      "description": "string",
      "columns": [
        {{
          "name": "string",
          "data_type": "string (e.g., 'UUID', 'VARCHAR(255)')",
          "nullable": boolean,
          "primary_key": boolean,
          "unique": boolean,
          "default": "string (e.g., 'gen_random_uuid()', 'NOW()', or null if none)",
          "description": "string"
        }}
      ],
      "foreign_keys": [
        {{
          "from_column": "string",
          "to_table": "string",
          "to_column": "string",
          "on_delete": "string (e.g., 'CASCADE', 'SET NULL')"
        }}
      ],
      "indexes": [
        {{
          "name": "string",
          "columns": ["string"],
          "is_unique": boolean,
          "reason": "string"
        }}
      ]
    }}
  ],
  "relationships": [
    {{
      "from_table": "string",
      "from_column": "string",
      "to_table": "string",
      "to_column": "string",
      "cardinality": "string (one-to-one, one-to-many, many-to-one, many-to-many)",
      "on_delete": "string"
    }}
  ]
}}
"""
        return prompt

    async def generate_schema(self, context_data: Dict[str, Any]) -> dict:
        prompt = self._build_prompt(context_data)
        
        try:
            response_text = await self.llm.generate(prompt)
            if response_text.startswith("```json"):
                response_text = response_text[7:-3]
            elif response_text.startswith("```"):
                response_text = response_text[3:-3]
            
            parsed_data = json.loads(response_text.strip())
            return parsed_data
        except Exception as e:
            logger.error(f"Schema Agent failed: {e}")
            raise Exception("Failed to generate database schema via AI.")

module6_architecture_schema_agent = Module6ArchitectureSchemaAgent()
