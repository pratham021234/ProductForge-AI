import pandas as pd

class FeatureMapper:
    INDUSTRY_MAP = {
        "fintech": "FINTECH",
        "financial technology": "FINTECH",
        "finance": "FINTECH",
        "healthtech": "HEALTHTECH",
        "health": "HEALTHTECH",
        "healthcare": "HEALTHTECH",
        "edtech": "EDTECH",
        "education": "EDTECH",
        "ecommerce": "ECOMMERCE",
        "e-commerce": "ECOMMERCE",
        "retail": "ECOMMERCE"
    }

    PRICING_MAP = {
        "subscription": "SUBSCRIPTION",
        "saas": "SUBSCRIPTION",
        "saas subscription": "SUBSCRIPTION",
        "freemium": "FREEMIUM",
        "one-time": "ONE_TIME",
        "perpetual": "ONE_TIME",
        "pay-as-you-go": "USAGE_BASED",
        "usage": "USAGE_BASED"
    }

    STAGE_MAP = {
        "pre-seed": "PRE_SEED",
        "pre seed": "PRE_SEED",
        "idea": "PRE_SEED",
        "seed": "SEED",
        "series a": "SERIES_A",
        "series b": "SERIES_B",
        "series c": "SERIES_C",
        "series d": "SERIES_D"
    }

    @staticmethod
    def map_features(df: pd.DataFrame) -> pd.DataFrame:
        mapped_df = df.copy()

        if 'industry' in mapped_df.columns:
            mapped_df['industry'] = mapped_df['industry'].astype(str).str.lower().str.strip().map(FeatureMapper.INDUSTRY_MAP).fillna("OTHER")
        
        if 'pricing_model' in mapped_df.columns:
            mapped_df['pricing_model'] = mapped_df['pricing_model'].astype(str).str.lower().str.strip().map(FeatureMapper.PRICING_MAP).fillna("OTHER")

        if 'startup_stage' in mapped_df.columns:
            mapped_df['startup_stage'] = mapped_df['startup_stage'].astype(str).str.lower().str.strip().map(FeatureMapper.STAGE_MAP).fillna("UNKNOWN")

        return mapped_df
