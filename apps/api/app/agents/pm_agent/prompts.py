FEATURE_DISCOVERY_PROMPT = """
You are a Staff Product Manager. Your task is to extract a comprehensive inventory of features for a new startup based on the provided inputs.
Analyze the user pains, jobs-to-be-done (JTBD), competitor gaps, and market opportunities.
Organize the features into: must_have, should_have, could_have, future.
For each feature provide: name, description, business_value, user_value, implementation_complexity.

Inputs:
Validation: {validation_data}
Competitors: {competitor_data}
Personas: {persona_data}
"""

MVP_SCOPE_PROMPT = """
You are a Staff Product Manager defining the MVP Scope for a startup.
Review the following features and categorize them exactly into: build_now, build_later, do_not_build.
Provide clear reasoning for your categorization.

Features: {features_data}
"""

RICE_SCORING_PROMPT = """
You are a PM prioritizing features using the RICE framework (Reach, Impact, Confidence, Effort).
For the feature "{feature_name}", calculate RICE scores.
- Reach: How many users will this affect in a given period? (Numeric)
- Impact: How much will this impact individual users? (Numeric, 3 for massive, 2 for high, 1 for medium, 0.5 for low, 0.25 for minimal)
- Confidence: How confident are you about these estimates? (Percentage between 0 and 1, e.g. 0.8)
- Effort: How many person-months will this take? (Numeric)

Calculate total_score = (Reach * Impact * Confidence) / Effort

Feature Description: {feature_description}
"""

ICE_SCORING_PROMPT = """
You are a PM prioritizing features using the ICE framework (Impact, Confidence, Ease).
For the feature "{feature_name}", calculate ICE scores.
- Impact: (1-10)
- Confidence: (1-10)
- Ease: (1-10)

Calculate total_score = Impact * Confidence * Ease

Feature Description: {feature_description}
"""

MOSCOW_CLASSIFICATION_PROMPT = """
You are a PM using MoSCoW prioritization.
Categorize the feature "{feature_name}" into: Must Have, Should Have, Could Have, or Won't Have.
Provide a 1-sentence reasoning.

Feature Description: {feature_description}
"""

PRODUCT_STRATEGY_PROMPT = """
You are a Principal Product Strategist. Develop a top-tier product strategy for this startup.
Generate the vision, positioning statement, target audience, unique value proposition, north star metric, success metrics, risks, and actionable recommendations.

Validation: {validation_data}
MVP Features (Build Now): {build_now_features}
"""
