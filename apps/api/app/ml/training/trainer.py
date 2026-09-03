import pandas as pd
import uuid
import logging
from typing import Dict, Any

from app.ml.training.config import TrainingConfig
from app.ml.training.splitter import DataSplitter
from app.ml.training.model_registry import ModelRegistry
from app.ml.training.evaluator import ModelEvaluator
from app.ml.training.experiment_manager import ExperimentManager

logger = logging.getLogger(__name__)

class TrainingPipeline:
    def __init__(self, config: TrainingConfig):
        self.config = config
        self.experiment_manager = ExperimentManager()
        self.experiment_id = str(uuid.uuid4())

    def execute(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Executes the full training pipeline."""
        logger.info(f"Starting Training Pipeline for Experiment ID: {self.experiment_id}")
        
        # 1. Dataset Summary
        target_col = self.config.target_column
        if target_col not in df.columns:
            raise ValueError(f"Target column '{target_col}' not found in dataset.")
            
        dataset_summary = {
            "rows": len(df),
            "features": len(df.columns) - 1,
            "target_distribution": df[target_col].value_counts().to_dict()
        }
        logger.info(f"Dataset Loaded: {dataset_summary['rows']} rows, {dataset_summary['features']} features.")

        # 2. Data Splitting
        X_train, X_test, y_train, y_test = DataSplitter.split(
            df=df,
            target_column=self.config.target_column,
            test_size=self.config.test_size,
            random_state=self.config.random_state,
            stratify=self.config.stratify
        )
        logger.info("Data Splitting Completed.")

        # 3. Train Models
        results = {}
        models = {}
        for model_name in self.config.models_to_train:
            logger.info(f"Training Model: {model_name}")
            try:
                model_obj = ModelRegistry.get_model(model_name, random_state=self.config.random_state)
                model_obj.train(X_train, y_train)
                models[model_name] = model_obj
                
                # 4. Evaluate Models
                logger.info(f"Evaluating Model: {model_name}")
                eval_results = ModelEvaluator.evaluate(model_obj, X_test, y_test)
                results[model_name] = eval_results["metrics"]
                
                if self.config.save_reports:
                    self.experiment_manager.save_metrics(self.experiment_id, model_name, eval_results)
                    
            except Exception as e:
                logger.error(f"Failed to train {model_name}: {str(e)}")

        if not results:
            raise RuntimeError("All models failed to train.")

        # 5. Compare & Select Best
        optimize_metric = self.config.optimize_metric
        winner_name = max(results.keys(), key=lambda k: results[k].get(optimize_metric, 0))
        logger.info(f"Winner Model: {winner_name} based on {optimize_metric}")

        # 6. Save Models & Reports
        if self.config.save_models:
            for name, model_obj in models.items():
                is_best = (name == winner_name)
                self.experiment_manager.save_model(model_obj.model, name, is_best=is_best)
            logger.info("Models Saved.")

        if self.config.save_reports:
            json_path, md_path = self.experiment_manager.generate_report(
                experiment_id=self.experiment_id,
                dataset_summary=dataset_summary,
                results=results,
                winner_name=winner_name
            )
            logger.info(f"Training Reports Generated at {json_path}")

        logger.info(f"Training Pipeline Completed. Best Model: {winner_name}")
        
        return {
            "experiment_id": self.experiment_id,
            "winner": winner_name,
            "metrics": results[winner_name],
            "all_results": results
        }
