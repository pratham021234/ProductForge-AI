import sys
import os
import pandas as pd
import logging

# Add apps/api to path
sys.path.insert(0, os.path.abspath("."))

from app.ml.training.config import TrainingConfig
from app.ml.training.trainer import TrainingPipeline
from app.ml.preprocessing.validators import DatasetValidator
from app.ml.services.preprocessing_service import DatasetPreprocessingService

logging.basicConfig(level=logging.INFO)

from sklearn.datasets import make_classification

def run_test():
    # 1. Generate Synthetic Dataset
    X, y = make_classification(n_samples=200, n_features=10, n_classes=2, random_state=42)
    df = pd.DataFrame(X, columns=[f"feature_{i}" for i in range(10)])
    df["success_label"] = y
    
    print("\n--- Synthetic Dataset for Training ---")
    print(df.head())
    
    # 3. Setup Training Configuration
    config = TrainingConfig(
        target_column="success_label",
        test_size=0.25, # Use 0.25 to get at least 1 test sample from our 4 valid rows
        random_state=42,
        stratify=False, # Stratify will fail on such a tiny mock dataset
        optimize_metric="roc_auc"
    )
    
    # 4. Initialize Pipeline
    pipeline = TrainingPipeline(config)
    
    # 5. Execute Training
    try:
        results = pipeline.execute(df)
        print("\n--- Training Results ---")
        import pprint
        pprint.pprint(results)
        
        # Verify Files
        print("\nChecking Artifacts:")
        print("Models:", os.listdir("app/ml/artifacts/models"))
        print("Metrics:", os.listdir("app/ml/artifacts/metrics"))
        print("Reports:", os.listdir("app/ml/artifacts/reports"))
        
    except Exception as e:
        print("Training Failed:", str(e))
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    run_test()
