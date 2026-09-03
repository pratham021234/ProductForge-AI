import pandas as pd
from app.ml.preprocessing.validators import DatasetValidator
from app.ml.services.preprocessing_service import DatasetPreprocessingService

def test_preprocessing():
    # Load mock
    df = pd.read_csv("mock_dataset.csv")
    
    print("--- RAW DATA ---")
    print(df)
    
    # 1. Validate
    schema_valid, schema_error = DatasetValidator.validate_schema(df)
    print("\nSchema Valid:", schema_valid)
    
    valid_df, invalid_df, logs = DatasetValidator.validate_rows(df)
    print("\nValid rows:", len(valid_df))
    print("Invalid rows:", len(invalid_df))
    print("Logs:", logs)
    
    # 2. Process
    if not valid_df.empty:
        processed_df, meta = DatasetPreprocessingService.process(valid_df)
        print("\n--- PROCESSED DATA ---")
        print(processed_df)
        print("\nMetadata:", meta)
        
        # 3. Report
        report = DatasetPreprocessingService.generate_data_quality_report(df, valid_df, invalid_df)
        print("\nReport:")
        import pprint
        pprint.pprint(report)

if __name__ == "__main__":
    test_preprocessing()
