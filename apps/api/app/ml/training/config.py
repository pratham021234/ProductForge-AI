from pydantic import BaseModel, Field

class TrainingConfig(BaseModel):
    target_column: str = Field(default="success_label", description="The label to predict")
    test_size: float = Field(default=0.2, description="Proportion of the dataset to include in the test split")
    random_state: int = Field(default=42, description="Seed for random operations")
    stratify: bool = Field(default=True, description="Whether to stratify the split")
    optimize_metric: str = Field(default="roc_auc", description="Metric to use for comparing models (accuracy, precision, recall, f1, roc_auc)")
    save_models: bool = Field(default=True, description="Whether to save trained models to disk")
    save_reports: bool = Field(default=True, description="Whether to save training metrics and reports")
    models_to_train: list[str] = Field(default=["random_forest", "xgboost"], description="List of model names to train")
