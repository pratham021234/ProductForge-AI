import json
from typing import Dict, Any

def generate_json(blueprint: Dict[str, Any]) -> str:
    """Returns the raw JSON blueprint."""
    return json.dumps(blueprint, indent=2)
