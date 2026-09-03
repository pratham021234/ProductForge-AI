from typing import Dict, Any, List

class NormalizedArchitecture:
    def __init__(self):
        self.stack: Dict[str, Any] = {}
        self.db_schema: Dict[str, Any] = {}
        self.api_spec: Dict[str, Any] = {}
        self.system_spec: Dict[str, Any] = {}
        self.infrastructure: List[Dict[str, Any]] = []
        self.mvp_features: List[Dict[str, Any]] = []

def normalize_architecture(
    stack_data: Dict[str, Any],
    db_schema_data: Dict[str, Any],
    api_spec_data: Dict[str, Any],
    system_spec_data: Dict[str, Any],
    infra_data: List[Dict[str, Any]],
    mvp_features: List[Dict[str, Any]]
) -> NormalizedArchitecture:
    
    norm = NormalizedArchitecture()
    norm.stack = stack_data or {}
    norm.db_schema = db_schema_data or {}
    norm.api_spec = api_spec_data or {}
    norm.system_spec = system_spec_data or {}
    norm.infrastructure = infra_data or []
    norm.mvp_features = mvp_features or []
    
    return norm
