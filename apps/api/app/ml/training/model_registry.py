from typing import Type
from app.ml.models.base_model import BaseMLModel
from app.ml.models.random_forest import RandomForestModel
from app.ml.models.xgboost_model import XGBoostModel

class ModelRegistry:
    """Registry to dynamically instantiate models based on string identifiers."""
    
    _registry = {
        "random_forest": RandomForestModel,
        "xgboost": XGBoostModel
    }

    @classmethod
    def register(cls, name: str, model_class: Type[BaseMLModel]):
        """Register a new model for future support (e.g. LightGBM)."""
        cls._registry[name] = model_class

    @classmethod
    def get_model(cls, name: str, **kwargs) -> BaseMLModel:
        """Instantiate a model by name."""
        if name not in cls._registry:
            raise ValueError(f"Model '{name}' not found in registry. Available models: {list(cls._registry.keys())}")
        
        return cls._registry[name](**kwargs)
