from typing import List, Dict, Any
from .rules import Finding
from .ai_reviewer import AIReviewOutput

class ReviewScores:
    def __init__(self):
        self.security = 100
        self.scalability = 100
        self.reliability = 100
        self.performance = 100
        self.infrastructure = 100
        self.ai_safety = 100
        self.overall = 100

def calculate_scores(deterministic_findings: List[Finding], ai_output: AIReviewOutput) -> ReviewScores:
    scores = ReviewScores()
    
    # Base penalities
    penalties = {
        'critical': 20,
        'high': 10,
        'medium': 5,
        'low': 2,
        'info': 0
    }
    
    # Combine findings
    all_findings = []
    
    # Dict adapter for deterministic findings
    for f in deterministic_findings:
        all_findings.append({
            'category': f.category.lower(),
            'severity': f.severity.lower()
        })
        
    for f in ai_output.findings:
        all_findings.append({
            'category': f.category.lower(),
            'severity': f.severity.lower()
        })
        
    # Apply penalties
    for f in all_findings:
        cat = f['category']
        sev = f['severity']
        penalty = penalties.get(sev, 0)
        
        if cat == 'security':
            scores.security = max(0, scores.security - penalty)
        elif cat == 'scalability':
            scores.scalability = max(0, scores.scalability - penalty)
        elif cat == 'reliability':
            scores.reliability = max(0, scores.reliability - penalty)
        elif cat == 'performance':
            scores.performance = max(0, scores.performance - penalty)
        elif cat == 'infrastructure':
            scores.infrastructure = max(0, scores.infrastructure - penalty)
            
    # AI Safety comes from the LLM directly
    scores.ai_safety = ai_output.ai_safety_score
    
    # Calculate weighted overall score
    weights = {
        'security': 0.25,
        'scalability': 0.20,
        'reliability': 0.20,
        'performance': 0.15,
        'infrastructure': 0.10,
        'ai_safety': 0.10
    }
    
    overall = (
        scores.security * weights['security'] +
        scores.scalability * weights['scalability'] +
        scores.reliability * weights['reliability'] +
        scores.performance * weights['performance'] +
        scores.infrastructure * weights['infrastructure'] +
        scores.ai_safety * weights['ai_safety']
    )
    
    scores.overall = int(round(overall))
    return scores
