from typing import List, Dict, Any
from .normalizer import NormalizedArchitecture

class Finding:
    def __init__(self, rule_id: str, category: str, severity: str, title: str, description: str, impact: str, recommendation: str, effort: str):
        self.rule_id = rule_id
        self.category = category
        self.severity = severity
        self.title = title
        self.description = description
        self.impact = impact
        self.recommendation_text = recommendation
        self.effort = effort

def evaluate_rules(norm: NormalizedArchitecture) -> List[Finding]:
    findings = []
    
    findings.extend(_check_api_security(norm))
    findings.extend(_check_caching(norm))
    findings.extend(_check_database_scaling(norm))
    findings.extend(_check_infrastructure(norm))
    
    return findings

def _check_api_security(norm: NormalizedArchitecture) -> List[Finding]:
    findings = []
    api_spec = norm.api_spec
    
    if api_spec:
        # Check for rate limiting
        has_rate_limiting = False
        endpoints = api_spec.get('endpoints', [])
        for ep in endpoints:
            if 'rate_limit' in str(ep).lower():
                has_rate_limiting = True
                break
                
        if not has_rate_limiting:
            findings.append(Finding(
                rule_id="SEC-RATE-001",
                category="security",
                severity="high",
                title="Missing API Rate Limiting",
                description="No explicit API rate limiting strategy was detected in the API specification.",
                impact="Public APIs may be vulnerable to abuse, scraping, and resource exhaustion.",
                recommendation="Introduce API rate limiting using Redis, an API Gateway, or a WAF.",
                effort="medium"
            ))
            
    return findings

def _check_caching(norm: NormalizedArchitecture) -> List[Finding]:
    findings = []
    stack = norm.stack
    
    if stack:
        cache_tech = stack.get('cache', {}).get('technology', '').lower()
        if not cache_tech or cache_tech == 'none':
            findings.append(Finding(
                rule_id="PERF-CACHE-001",
                category="performance",
                severity="medium",
                title="Missing Caching Strategy",
                description="No dedicated caching layer (like Redis or Memcached) is defined.",
                impact="Database may experience high load for frequently accessed data, increasing latency.",
                recommendation="Add Redis caching for session management and frequently accessed queries.",
                effort="medium"
            ))
            
    return findings

def _check_database_scaling(norm: NormalizedArchitecture) -> List[Finding]:
    findings = []
    db_schema = norm.db_schema
    
    if db_schema:
        tables = db_schema.get('tables', [])
        if len(tables) > 10:
            # Assume a moderately complex app
            findings.append(Finding(
                rule_id="SCL-DB-001",
                category="scalability",
                severity="low",
                title="Consider Database Connection Pooling",
                description="The schema is moderately complex. As traffic grows, direct DB connections may become a bottleneck.",
                impact="Connection exhaustion leading to downtime during traffic spikes.",
                recommendation="Implement connection pooling (e.g., PgBouncer) before scaling horizontally.",
                effort="low"
            ))
            
    return findings

def _check_infrastructure(norm: NormalizedArchitecture) -> List[Finding]:
    findings = []
    
    if not norm.infrastructure:
        findings.append(Finding(
            rule_id="INF-MISSING-001",
            category="infrastructure",
            severity="critical",
            title="Missing Infrastructure Plan",
            description="No deployment infrastructure has been generated yet.",
            impact="Cannot safely deploy the architecture to production.",
            recommendation="Generate the Infrastructure Recommendation profiles.",
            effort="high"
        ))
        
    return findings
