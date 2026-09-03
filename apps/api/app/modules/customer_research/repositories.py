from app.modules.customer_research.repository import (
    customer_research_repo,
    persona_repo,
    jtbd_repo,
    user_journey_repo,
    icp_repo
)

customer_research_repository = customer_research_repo
icp_repository = icp_repo
persona_repository = persona_repo
jtbd_repository = jtbd_repo
user_journey_repository = user_journey_repo

__all__ = [
    "customer_research_repository",
    "icp_repository",
    "persona_repository",
    "jtbd_repository",
    "user_journey_repository",
    "customer_research_repo",
    "persona_repo",
    "jtbd_repo",
    "user_journey_repo",
    "icp_repo"
]
