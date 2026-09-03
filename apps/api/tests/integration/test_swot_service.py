import pytest
from unittest.mock import AsyncMock, patch
import uuid

from app.modules.swot.service import SWOTAnalysisService
from fastapi import HTTPException

@pytest.mark.asyncio
async def test_swot_service_generate():
    service = SWOTAnalysisService()
    
    mock_db = AsyncMock()
    project_id = uuid.uuid4()
    competitor_id = uuid.uuid4()
    
    with patch("app.modules.swot.service.project_repo.get", new_callable=AsyncMock) as mock_proj, \
         patch("app.modules.swot.service.competitor_repo.get", new_callable=AsyncMock) as mock_comp:
        
        mock_proj.return_value = None  # Force 404 Project not found
        
        with pytest.raises(HTTPException) as exc:
            await service.generate_swot_for_competitor(mock_db, project_id, competitor_id)
            
        assert exc.value.status_code == 404
        assert exc.value.detail == "Project not found"
