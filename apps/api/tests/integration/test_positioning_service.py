import pytest
from unittest.mock import AsyncMock, patch
import uuid

from app.modules.positioning.service import PositioningService
from fastapi import HTTPException

@pytest.mark.asyncio
async def test_positioning_service_generate():
    service = PositioningService()
    
    mock_db = AsyncMock()
    project_id = uuid.uuid4()
    user_id = uuid.uuid4()
    
    with patch("app.modules.positioning.service.project_repo.get", new_callable=AsyncMock) as mock_proj:
        mock_proj.return_value = None  # Force 404 Project not found
        
        with pytest.raises(HTTPException) as exc:
            await service.generate_positioning(mock_db, project_id, user_id)
            
        assert exc.value.status_code == 404
        assert exc.value.detail == "Project not found"
