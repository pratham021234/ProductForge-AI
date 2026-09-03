import json
from typing import List, Dict, Any

class JSONExporter:
    @staticmethod
    def generate(project_name: str, features: List[Dict[str, Any]], scope: Dict[str, Any], prds: List[Dict[str, Any]]) -> str:
        payload = {
            "project_name": project_name,
            "features": features,
            "mvp_scope": scope,
            "prds": prds
        }
        return json.dumps(payload, indent=2)

json_exporter = JSONExporter()
