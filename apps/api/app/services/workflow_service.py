import logging
import uuid
from typing import Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from langchain_core.runnables import RunnableConfig

from app.models.audit_log import AuditLog
from app.agents.graph import create_graph
from app.agents.state.project_state import ProductForgeWorkflowState

logger = logging.getLogger(__name__)

class WorkflowOrchestratorService:
    def __init__(self, db: AsyncSession, user_id: uuid.UUID = None, org_id: uuid.UUID = None):
        self.db = db
        self.user_id = user_id
        self.org_id = org_id
        # Build graph instance
        self.app = create_graph()

    async def _log_audit(self, action: str, entity_id: str, metadata: dict = None):
        """Creates an enterprise audit trail record."""
        audit = AuditLog(
            user_id=self.user_id,
            organization_id=self.org_id,
            action=action,
            entity_type="workflow",
            entity_id=entity_id,
            metadata_=metadata or {}
        )
        self.db.add(audit)
        await self.db.commit()

    async def start_workflow(self, project_id: uuid.UUID, initial_data: Dict[str, Any]) -> Dict[str, Any]:
        """Starts a brand new workflow from the Idea phase."""
        thread_id = str(project_id)
        config: RunnableConfig = {"configurable": {"thread_id": thread_id}}
        
        # Build initial state
        state = ProductForgeWorkflowState(
            metadata={
                "project_id": str(project_id),
                "version": 1
            },
            idea={
                "idea": initial_data.get("idea", ""),
                "industry": initial_data.get("industry", ""),
                "country": initial_data.get("country", "")
            },
            workflow_status="RUNNING",
            current_step="input",
            workflow_progress=0
        )
        
        await self._log_audit("WORKFLOW_STARTED", thread_id, {"initial_data": initial_data})
        
        # Execute the graph asynchronously until completion or an interrupt (approval node)
        final_state = await self.app.ainvoke(state.model_dump(), config=config)
        
        # Check if it was paused
        state_info = await self.app.aget_state(config)
        
        if state_info.next:
            await self._log_audit("WORKFLOW_PAUSED", thread_id, {"pending_node": state_info.next[0]})
            return {"status": "PAUSED", "pending_approval": state_info.next[0], "state": final_state}
            
        await self._log_audit("WORKFLOW_COMPLETED", thread_id, {"progress": 100})
        return {"status": "COMPLETED", "state": final_state}

    async def resume_workflow(self, project_id: uuid.UUID, decision: str) -> Dict[str, Any]:
        """Resumes a paused workflow at an approval checkpoint."""
        thread_id = str(project_id)
        config: RunnableConfig = {"configurable": {"thread_id": thread_id}}
        
        state_info = await self.app.aget_state(config)
        
        if not state_info or not state_info.next:
            raise HTTPException(status_code=400, detail="No pending workflow to resume for this project.")
            
        pending_node = state_info.next[0]
        
        await self._log_audit("WORKFLOW_RESUMED", thread_id, {"decision": decision, "node": pending_node})
        
        # Update the state's approval_status manually before resuming
        await self.app.aupdate_state(config, {"approval_status": decision}, as_node=pending_node)
        
        # Continue execution
        final_state = await self.app.ainvoke(None, config=config)
        
        # Check if it paused again
        new_state_info = await self.app.aget_state(config)
        
        if new_state_info.next:
            await self._log_audit("WORKFLOW_PAUSED", thread_id, {"pending_node": new_state_info.next[0]})
            return {"status": "PAUSED", "pending_approval": new_state_info.next[0], "state": final_state}
            
        await self._log_audit("WORKFLOW_COMPLETED", thread_id, {"progress": 100})
        return {"status": "COMPLETED", "state": final_state}

    async def get_progress(self, project_id: uuid.UUID) -> Dict[str, Any]:
        """Fetch the current state and progress from MemorySaver."""
        config: RunnableConfig = {"configurable": {"thread_id": str(project_id)}}
        state_info = await self.app.aget_state(config)
        
        if not state_info:
            raise HTTPException(status_code=404, detail="Workflow not found.")
            
        vals = state_info.values
        return {
            "progress": vals.get("workflow_progress", 0),
            "status": vals.get("workflow_status", "UNKNOWN"),
            "current_step": vals.get("current_step", ""),
            "pending_approval": state_info.next[0] if state_info.next else None
        }
