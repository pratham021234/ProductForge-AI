import pytest
from app.agents.validation.scoring import calculate_validation_score
from app.agents.validation.schemas import ValidationResult

def test_validation_scoring():
    # Max score
    assert calculate_validation_score(10, 10, 1) == 100
    # Min score
    assert calculate_validation_score(1, 1, 10) == 10
    # Mid score
    assert calculate_validation_score(5, 5, 5) == 20 + 20 + 12
    
def test_validation_schema():
    # Valid
    result = ValidationResult(
        pain_score=8,
        market_score=9,
        risk_score=3,
        executive_summary="Good idea",
        strengths=["A", "B"],
        risks=["C"],
        suggestions=["D"]
    )
    assert result.pain_score == 8
    
    # Invalid pain score
    with pytest.raises(ValueError):
        ValidationResult(
            pain_score=11,
            market_score=9,
            risk_score=3,
            executive_summary="Good idea",
            strengths=["A", "B"],
            risks=["C"],
            suggestions=["D"]
        )
