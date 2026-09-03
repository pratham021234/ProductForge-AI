class MLException(Exception):
    """Base exception for ML module"""
    def __init__(self, message: str):
        self.message = message
        super().__init__(self.message)

class ModelNotAvailableException(MLException):
    """Raised when a requested model is not available for inference"""
    pass

class PredictionValidationException(MLException):
    """Raised when input features for a prediction are invalid"""
    pass
