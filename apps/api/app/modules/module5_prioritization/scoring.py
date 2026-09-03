def calculate_rice_score(reach: float, impact: float, confidence: float, effort: float) -> float:
    """
    RICE = (Reach * Impact * Confidence) / Effort
    Confidence is expected as a percentage (e.g. 85 for 85%).
    We divide by 100 here if it's > 1.
    """
    if effort <= 0:
        return 0.0
        
    conf = confidence / 100.0 if confidence > 1 else confidence
    score = (reach * impact * conf) / effort
    return round(score, 2)

def calculate_ice_score(impact: float, confidence: float, ease: float) -> float:
    """
    ICE = Impact * Confidence * Ease
    """
    score = impact * confidence * ease
    return round(score, 2)

def moscow_to_weight(category: str) -> int:
    mapping = {
        "Must Have": 4,
        "Should Have": 3,
        "Could Have": 2,
        "Won't Have": 1
    }
    return mapping.get(category, 0)
