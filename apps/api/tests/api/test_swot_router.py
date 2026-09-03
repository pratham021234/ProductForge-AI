import pytest
from httpx import AsyncClient
import uuid

@pytest.mark.asyncio
async def test_get_swot_not_found(authenticated_client: AsyncClient):
    project_id = uuid.uuid4()
    competitor_id = uuid.uuid4()
    
    response = await authenticated_client.get(f"/api/v1/projects/{project_id}/competitors/{competitor_id}/swot")
    # Without creating one, should return 404
    assert response.status_code == 404
