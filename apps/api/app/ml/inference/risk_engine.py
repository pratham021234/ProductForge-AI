class RiskEngine:
    """Calculates risk levels based on success probability."""
    
    # Configurable thresholds
    HIGH_RISK_THRESHOLD = 40.0
    MEDIUM_RISK_THRESHOLD = 70.0

    @classmethod
    def calculate_risk(cls, success_probability: float) -> str:
        """
        Converts probability into risk level.
        0 - 39.99%: High Risk
        40 - 69.99%: Medium Risk
        70 - 100%: Low Risk
        """
        if success_probability < cls.HIGH_RISK_THRESHOLD:
            return "High Risk"
        elif success_probability < cls.MEDIUM_RISK_THRESHOLD:
            return "Medium Risk"
        else:
            return "Low Risk"
