import pytest
from unittest.mock import patch

from app.modules.positioning.agent import PositioningAgent
from app.modules.positioning.schemas import AIPositioningData

@pytest.mark.asyncio
async def test_positioning_agent_mock():
    # Test the fallback mock generator behavior when API key is missing
    with patch("app.modules.positioning.agent.settings.GEMINI_API_KEY", new=None):
        agent = PositioningAgent()
        result = await agent.generate_positioning("Project Idea", "Comps", "Gaps")
        
        assert isinstance(result, AIPositioningData)
        assert len(result.advantages) > 0
        assert result.advantages[0].score == 9.0
        assert result.positioning_statement == "Mock Positioning Statement"
