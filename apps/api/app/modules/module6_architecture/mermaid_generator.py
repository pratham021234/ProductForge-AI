from typing import Dict, Any, List

class MermaidGenerator:
    """
    Deterministically generates Mermaid ER diagrams from a structured JSON schema.
    """
    @staticmethod
    def generate_diagram(schema_json: Dict[str, Any]) -> str:
        tables = schema_json.get("tables", [])
        
        lines = ["erDiagram"]
        
        # 1. Generate Relationships
        for table in tables:
            from_table = table["name"].upper()
            
            for fk in table.get("foreign_keys", []):
                to_table = fk["to_table"].upper()
                # Determine cardinality (defaulting to One-to-Many, as is standard for simple FKs)
                # Since FK is on from_table referencing to_table: to_table (1) has many from_table (N)
                
                # We'll use a standard one-to-many relationship label
                # to_table ||--o{ from_table
                
                # Create a semantic label based on the tables. 
                # e.g., if from_table is 'LEADS', and to_table is 'USERS', label = 'owns' or 'contains'
                # For simplicity in deterministic parsing, we can just say 'has' or 'contains'
                label = "contains"
                if from_table.endswith("S") and to_table.endswith("S"):
                     label = f"has_{from_table.lower()}"
                
                lines.append(f"    {to_table} ||--o{{ {from_table} : \"{label}\"")

        lines.append("")

        # 2. Generate Entities (Tables and Columns)
        for table in tables:
            table_name = table["name"].upper()
            lines.append(f"    {table_name} {{")
            
            for col in table.get("columns", []):
                col_name = col["name"]
                
                # Normalize types to be Mermaid-safe (no spaces/parentheses if possible)
                # e.g. VARCHAR(255) -> string
                data_type = col["data_type"].split("(")[0].lower()
                if "varchar" in data_type or "text" in data_type or "char" in data_type:
                    mermaid_type = "string"
                elif "int" in data_type or "serial" in data_type:
                    mermaid_type = "int"
                elif "uuid" in data_type:
                    mermaid_type = "uuid"
                elif "bool" in data_type:
                    mermaid_type = "boolean"
                elif "time" in data_type or "date" in data_type:
                    mermaid_type = "datetime"
                elif "float" in data_type or "decimal" in data_type or "numeric" in data_type:
                    mermaid_type = "decimal"
                else:
                    mermaid_type = data_type
                    
                markers = []
                if col.get("primary_key"):
                    markers.append("PK")
                
                # Check if this column is a foreign key
                is_fk = any(fk["from_column"] == col_name for fk in table.get("foreign_keys", []))
                if is_fk:
                    markers.append("FK")
                
                marker_str = " ".join(markers)
                
                # Mermaid syntax: type name [PK|FK] "comment"
                lines.append(f"        {mermaid_type} {col_name} {marker_str}")
                
            lines.append("    }")
            lines.append("")

        return "\n".join(lines)

mermaid_generator = MermaidGenerator()
