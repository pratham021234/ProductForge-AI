import pytest
import json
from unittest.mock import AsyncMock, patch

from app.modules.swot.agent import SWOTGeneratorAgent
from app.modules.swot.schemas import AIGeneratedSWOT
from app.modules.swot.models import SWOTCategory

@pytest.mark.asyncio
async def test_swot_generator_agent_mock():
    # Test the fallback mock generator behavior when API key is missing
    with patch("app.modules.swot.agent.settings.GEMINI_API_KEY", new=None):
        agent = SWOTGeneratorAgent()
        result = await agent.generate_swot("Project", {"name": "Test"})
        
        assert isinstance(result, AIGeneratedSWOT)
        assert len(result.strengths) > 0
        assert result.strengths[0].category == SWOTCategory.STRENGTH
        assert result.strengths[0].confidence_score == 9.0
