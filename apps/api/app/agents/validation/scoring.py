def calculate_validation_score(pain_score: int, market_score: int, risk_score: int) -> int:
    """
    Calculates the overall validation score from 1 to 100.
    
    pain_score (1-10): Higher is better (more severe problem) - 40% weight
    market_score (1-10): Higher is better (larger market opportunity) - 40% weight
    risk_score (1-10): Lower is better (less risk) - 20% weight
    """
    # Clamp values between 1 and 10 to ensure safety
    pain = max(1, min(10, pain_score))
    market = max(1, min(10, market_score))
    risk = max(1, min(10, risk_score))
    
    score = (pain * 4) + (market * 4) + ((11 - risk) * 2)
    return int(score)
