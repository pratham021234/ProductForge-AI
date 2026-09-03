import logging
from app.agents.state.project_state import ProductForgeWorkflowState
from app.services.ml_service import StartupPredictionService

logger = logging.getLogger(__name__)

async def ml_node(state: ProductForgeWorkflowState) -> ProductForgeWorkflowState:
    logger.info("--- ENTERING ML NODE ---")
    
    if isinstance(state, dict):
        state["current_step"] = "ML_PREDICTION"
        state["workflow_progress"] = 90
        project_id = state.get("metadata", {}).get("project_id")
        val_data = state.get("validation_data", {})
        pm_data = state.get("pm_data", {})
    else:
        state.current_step = "ML_PREDICTION"
        state.workflow_progress = 90
        project_id = state.metadata.project_id if hasattr(state, "metadata") else None
        val_data = getattr(state, "validation_data", {}) or {}
        pm_data = getattr(state, "pm_data", {}) or {}

    features = {
        "validation_score": val_data.get("validation_score", 50),
        "market_score": val_data.get("market_score", 50),
        "competition_score": val_data.get("risk_score", 50), # using risk as proxy
        "audience_size": 100000,
        "feature_count": len(pm_data.get("features", [])),
        "complexity_score": 5,
        "pricing_score": 60
    }
    
    # Needs a DB session technically, but this is a node. 
    # For now, we will mock the DB call or instantiate a temporary session.
    # Alternatively, we can just run the inference and wait for API to save.
    from app.db.session import async_session
    async with async_session() as db:
        service = StartupPredictionService(db)
        prediction = await service.predict_success(project_id, features)
        
        ml_data = {
            "success_probability": prediction.success_probability,
            "confidence_score": prediction.confidence_score,
            "risk_level": prediction.risk_level,
            "explanation": prediction.prediction_details.get("explanation")
        }

    if isinstance(state, dict):
        state["ml_data"] = ml_data
    else:
        state.ml_data = ml_data
        
    logger.info("--- EXITING ML NODE ---")
    return state
