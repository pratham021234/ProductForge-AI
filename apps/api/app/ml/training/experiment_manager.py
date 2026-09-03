import os
import json
import uuid
import joblib
from datetime import datetime
from typing import Dict, Any, Optional, Tuple

class ExperimentManager:
    """Manages experiment tracking, saving models, and generating reports."""

    def __init__(self, base_dir: str = "app/ml/artifacts"):
        self.models_dir = os.path.join(base_dir, "models")
        self.metrics_dir = os.path.join(base_dir, "metrics")
        self.reports_dir = os.path.join(base_dir, "reports")
        
        os.makedirs(self.models_dir, exist_ok=True)
        os.makedirs(self.metrics_dir, exist_ok=True)
        os.makedirs(self.reports_dir, exist_ok=True)

    def save_model(self, model_obj: Any, model_name: str, is_best: bool = False) -> str:
        """Saves a model via joblib."""
        filepath = os.path.join(self.models_dir, f"{model_name}.pkl")
        joblib.dump(model_obj, filepath)
        
        if is_best:
            best_filepath = os.path.join(self.models_dir, "startup_success_model.pkl")
            joblib.dump(model_obj, best_filepath)
            
        return filepath

    def save_metrics(self, experiment_id: str, model_name: str, metrics: Dict[str, Any]) -> str:
        """Saves metrics to JSON."""
        data = {
            "experiment_id": experiment_id,
            "model_name": model_name,
            "timestamp": datetime.utcnow().isoformat(),
            **metrics
        }
        
        filepath = os.path.join(self.metrics_dir, f"{model_name}_{experiment_id}.json")
        with open(filepath, "w") as f:
            json.dump(data, f, indent=2)
            
        return filepath

    def generate_report(
        self, 
        experiment_id: str, 
        dataset_summary: Dict[str, Any], 
        results: Dict[str, Any], 
        winner_name: str
    ) -> Tuple[str, str]:
        """Generates a Markdown and JSON report of the training run."""
        
        # JSON Report
        report_data = {
            "experiment_id": experiment_id,
            "timestamp": datetime.utcnow().isoformat(),
            "dataset_summary": dataset_summary,
            "results": results,
            "winner": winner_name
        }
        
        json_path = os.path.join(self.reports_dir, f"report_{experiment_id}.json")
        with open(json_path, "w") as f:
            json.dump(report_data, f, indent=2)

        # Markdown Report
        md_lines = [
            f"# Training Report: {experiment_id}",
            f"**Date:** {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC')}",
            "",
            "## Dataset Summary",
            f"- **Rows:** {dataset_summary.get('rows', 0)}",
            f"- **Features:** {dataset_summary.get('features', 0)}",
            f"- **Target Distribution:** {dataset_summary.get('target_distribution', {})}",
            "",
            "## Model Comparison",
            "| Model | Accuracy | Precision | Recall | F1 Score | ROC AUC |",
            "|-------|----------|-----------|--------|----------|---------|"
        ]
        
        for name, metrics in results.items():
            md_lines.append(
                f"| {name} | "
                f"{metrics.get('accuracy', 0):.4f} | "
                f"{metrics.get('precision', 0):.4f} | "
                f"{metrics.get('recall', 0):.4f} | "
                f"{metrics.get('f1', 0):.4f} | "
                f"{metrics.get('roc_auc', 0):.4f} |"
            )

        md_lines.extend([
            "",
            "## Winner",
            f"**{winner_name}** was selected as the best model.",
            "",
            "## Recommendations",
            "- Monitor the ROC AUC on new data distributions.",
            "- Consider hyperparameter tuning if performance degrades."
        ])
        
        md_path = os.path.join(self.reports_dir, f"report_{experiment_id}.md")
        with open(md_path, "w") as f:
            f.write("\n".join(md_lines))
            
        return json_path, md_path
