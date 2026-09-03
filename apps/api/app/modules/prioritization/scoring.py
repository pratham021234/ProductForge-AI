class ScoringEngine:
    @staticmethod
    def calculate_rice(reach: int, impact: int, confidence: int, effort: int) -> float:
        """
        RICE = (Reach * Impact * Confidence) / Effort
        We cap the max to 1000 and min to 0. Since values are 1-10:
        Max possible = (10 * 10 * 10) / 1 = 1000
        """
        if effort <= 0:
            effort = 1
        score = (reach * impact * confidence) / effort
        return round(score, 1)

    @staticmethod
    def calculate_ice(impact: int, confidence: int, ease: int) -> float:
        """
        ICE = Impact * Confidence * Ease
        Max possible = 10 * 10 * 10 = 1000
        """
        score = impact * confidence * ease
        return round(float(score), 1)

scoring_engine = ScoringEngine()
