import logging

ml_logger = logging.getLogger("ml_infrastructure")
ml_logger.setLevel(logging.INFO)

if not ml_logger.handlers:
    ch = logging.StreamHandler()
    ch.setLevel(logging.INFO)
    formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
    ch.setFormatter(formatter)
    ml_logger.addHandler(ch)

def log_prediction_attempt(organization_id: str, project_id: str, features_count: int):
    ml_logger.info(f"Prediction attempt: org={organization_id} project={project_id} features={features_count}")

def log_model_unavailable(model_type: str):
    ml_logger.warning(f"Model unavailable: {model_type}. Infrastructure ready for future deployment.")
