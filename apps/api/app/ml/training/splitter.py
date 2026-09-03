import pandas as pd
from sklearn.model_selection import train_test_split
from typing import Tuple

class DataSplitter:
    @staticmethod
    def split(
        df: pd.DataFrame, 
        target_column: str, 
        test_size: float = 0.2, 
        random_state: int = 42, 
        stratify: bool = True
    ) -> Tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series]:
        """Splits data into train and test sets."""
        
        if target_column not in df.columns:
            raise ValueError(f"Target column '{target_column}' not found in dataset.")
            
        X = df.drop(columns=[target_column])
        y = df[target_column]
        
        stratify_col = y if stratify else None
        
        # Determine if stratification is possible (requires >=2 instances of each class in y)
        if stratify and len(y) > 1:
            try:
                X_train, X_test, y_train, y_test = train_test_split(
                    X, y, 
                    test_size=test_size, 
                    random_state=random_state, 
                    stratify=stratify_col
                )
            except ValueError:
                # Fallback to non-stratified if minority classes are too small
                X_train, X_test, y_train, y_test = train_test_split(
                    X, y, 
                    test_size=test_size, 
                    random_state=random_state
                )
        else:
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, 
                test_size=test_size, 
                random_state=random_state
            )
            
        return X_train, X_test, y_train, y_test
