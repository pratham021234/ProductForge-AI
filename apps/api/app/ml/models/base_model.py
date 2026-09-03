from abc import ABC, abstractmethod
import pandas as pd
from typing import Any, Dict

class BaseMLModel(ABC):
    """
    Abstract base class for all ML Models in ProductForge AI.
    Provides standard interface for training, prediction, evaluation, and saving.
    """
    
    def __init__(self, **kwargs):
        self.model = None
        self.hyperparameters = kwargs
        
    @abstractmethod
    def train(self, X_train: pd.DataFrame, y_train: pd.Series) -> None:
        """Trains the model on the provided data."""
        pass

    @abstractmethod
    def predict(self, X: pd.DataFrame) -> pd.Series:
        """Returns binary predictions."""
        pass
        
    @abstractmethod
    def predict_proba(self, X: pd.DataFrame) -> pd.Series:
        """Returns probability scores."""
        pass

    @abstractmethod
    def get_params(self) -> Dict[str, Any]:
        """Returns model hyperparameters."""
        pass
