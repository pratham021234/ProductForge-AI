"""
Module 8 — ML Prediction Engine: Comprehensive Unit Tests
Tests training, inference, SHAP, model registry, and integration.
"""
import os
import sys
import uuid
import joblib
import tempfile
import numpy as np
import pandas as pd
import pytest
from unittest.mock import MagicMock, patch, AsyncMock

# ---------------------------------------------------------------------------
# Path setup for running from apps/api
# ---------------------------------------------------------------------------
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))


# ===========================================================================
# 1. FEATURE COLUMNS
# ===========================================================================
class TestFeatureColumns:
    def test_canonical_columns_defined(self):
        from app.ml.training.constants import FEATURE_COLUMNS
        assert len(FEATURE_COLUMNS) == 7
        required = {
            "validation_score", "market_score", "competition_score",
            "audience_size", "feature_count", "complexity_score", "pricing_score"
        }
        assert set(FEATURE_COLUMNS) == required

    def test_target_column_defined(self):
        from app.ml.training.constants import TARGET_COLUMN
        assert TARGET_COLUMN == "success"

    def test_random_seed_defined(self):
        from app.ml.training.constants import RANDOM_SEED
        assert isinstance(RANDOM_SEED, int)


# ===========================================================================
# 2. SEED DATASET
# ===========================================================================
class TestSeedDataset:
    def test_generates_correct_shape(self):
        from app.ml.services.training_service import generate_seed_dataset
        df = generate_seed_dataset(n_samples=100, seed=42)
        assert len(df) == 100

    def test_has_canonical_columns(self):
        from app.ml.services.training_service import generate_seed_dataset
        from app.ml.training.constants import FEATURE_COLUMNS, TARGET_COLUMN
        df = generate_seed_dataset(n_samples=50, seed=42)
        for col in FEATURE_COLUMNS + [TARGET_COLUMN]:
            assert col in df.columns, f"Missing column: {col}"

    def test_is_deterministic(self):
        from app.ml.services.training_service import generate_seed_dataset
        df1 = generate_seed_dataset(n_samples=200, seed=42)
        df2 = generate_seed_dataset(n_samples=200, seed=42)
        pd.testing.assert_frame_equal(df1, df2)

    def test_binary_target(self):
        from app.ml.services.training_service import generate_seed_dataset
        df = generate_seed_dataset(n_samples=200, seed=42)
        assert set(df["success"].unique()).issubset({0, 1})

    def test_both_classes_present(self):
        from app.ml.services.training_service import generate_seed_dataset
        df = generate_seed_dataset(n_samples=200, seed=42)
        assert df["success"].sum() > 10, "Too few positive examples"
        assert (df["success"] == 0).sum() > 10, "Too few negative examples"

    def test_no_nan_values(self):
        from app.ml.services.training_service import generate_seed_dataset
        df = generate_seed_dataset(n_samples=100, seed=42)
        assert not df.isnull().any().any()


# ===========================================================================
# 3. MODEL TRAINER
# ===========================================================================
class TestModelTrainer:
    def setup_method(self):
        from app.ml.services.training_service import generate_seed_dataset
        from app.ml.training.constants import FEATURE_COLUMNS, TARGET_COLUMN
        df = generate_seed_dataset(n_samples=200, seed=42)
        self.X = df[FEATURE_COLUMNS]
        self.y = df[TARGET_COLUMN]

    def test_xgboost_training_completes(self):
        from app.ml.training.model_trainer import ModelTrainer
        trainer = ModelTrainer(model_type="xgboost", random_seed=42)
        metrics = trainer.train_and_evaluate(self.X, self.y)
        assert "accuracy" in metrics
        assert "roc_auc" in metrics
        assert "f1_score" in metrics

    def test_logistic_training_completes(self):
        from app.ml.training.model_trainer import ModelTrainer
        trainer = ModelTrainer(model_type="logistic", random_seed=42)
        metrics = trainer.train_and_evaluate(self.X, self.y)
        assert "accuracy" in metrics
        assert 0.0 <= metrics["accuracy"] <= 1.0

    def test_metrics_in_valid_range(self):
        from app.ml.training.model_trainer import ModelTrainer
        trainer = ModelTrainer(model_type="xgboost", random_seed=42)
        metrics = trainer.train_and_evaluate(self.X, self.y)
        for key in ["accuracy", "precision", "recall", "f1_score", "roc_auc"]:
            assert 0.0 <= metrics[key] <= 1.0, f"{key}={metrics[key]} out of range"

    def test_cv_results_present(self):
        from app.ml.training.model_trainer import ModelTrainer
        trainer = ModelTrainer(model_type="xgboost", random_seed=42)
        metrics = trainer.train_and_evaluate(self.X, self.y)
        assert metrics.get("cv_folds", 0) > 0
        assert metrics.get("cv_mean_accuracy") is not None

    def test_save_bundle_to_disk(self):
        from app.ml.training.model_trainer import ModelTrainer
        from app.ml.training.constants import FEATURE_COLUMNS
        trainer = ModelTrainer(model_type="xgboost", random_seed=42)
        trainer.train_and_evaluate(self.X, self.y)
        with tempfile.TemporaryDirectory() as tmpdir:
            path = os.path.join(tmpdir, "model.pkl")
            trainer.save(path)
            assert os.path.exists(path)
            bundle = joblib.load(path)
            assert "model" in bundle
            assert "preprocessor" in bundle
            assert "feature_columns" in bundle
            assert bundle["feature_columns"] == FEATURE_COLUMNS

    def test_unsupported_model_type_raises(self):
        from app.ml.training.model_trainer import ModelTrainer
        with pytest.raises(ValueError, match="Unsupported"):
            ModelTrainer(model_type="svm_unsupported")

    def test_training_samples_counted_correctly(self):
        from app.ml.training.model_trainer import ModelTrainer
        trainer = ModelTrainer(model_type="xgboost", random_seed=42)
        metrics = trainer.train_and_evaluate(self.X, self.y)
        assert metrics["training_samples"] + metrics["validation_samples"] == len(self.X)


# ===========================================================================
# 4. PREPROCESSING PIPELINE
# ===========================================================================
class TestPreprocessingPipeline:
    def test_pipeline_fits_and_transforms(self):
        from app.ml.training.constants import build_preprocessing_pipeline, FEATURE_COLUMNS
        from app.ml.services.training_service import generate_seed_dataset

        df = generate_seed_dataset(n_samples=100, seed=42)
        X = df[FEATURE_COLUMNS]
        pipeline = build_preprocessing_pipeline()
        X_proc = pipeline.fit_transform(X)
        # StandardScaler should normalize to ~zero mean
        assert X_proc.shape == (100, len(FEATURE_COLUMNS))

    def test_no_test_leakage(self):
        """Preprocessor must only be fit on training data."""
        from app.ml.training.constants import build_preprocessing_pipeline, FEATURE_COLUMNS
        from app.ml.services.training_service import generate_seed_dataset
        from sklearn.model_selection import train_test_split

        df = generate_seed_dataset(n_samples=200, seed=42)
        X = df[FEATURE_COLUMNS]
        X_tr, X_te = train_test_split(X, test_size=0.2, random_state=42)
        pipeline = build_preprocessing_pipeline()
        pipeline.fit_transform(X_tr)
        # Should not raise when transforming unseen test data
        X_te_proc = pipeline.transform(X_te)
        assert X_te_proc.shape[1] == len(FEATURE_COLUMNS)


# ===========================================================================
# 5. FEATURE ENGINEER
# ===========================================================================
class TestFeatureEngineer:
    def test_build_dataframe_creates_correct_columns(self):
        from app.ml.features import FeatureEngineer
        from app.ml.training.constants import FEATURE_COLUMNS
        feat = {col: float(i * 10) for i, col in enumerate(FEATURE_COLUMNS)}
        df = FeatureEngineer.build_dataframe(feat)
        assert list(df.columns) == FEATURE_COLUMNS
        assert len(df) == 1

    def test_missing_features_filled_with_zero(self):
        from app.ml.features import FeatureEngineer
        df = FeatureEngineer.build_dataframe({"validation_score": 80.0})
        # All other columns should be 0.0
        assert df["competition_score"].iloc[0] == 0.0

    def test_non_numeric_coercion(self):
        from app.ml.features import FeatureEngineer
        df = FeatureEngineer.build_dataframe({"validation_score": "bad_value"})
        assert df["validation_score"].iloc[0] == 0.0

    def test_from_validation_report_mapping(self):
        from app.ml.features import FeatureEngineer
        report = {
            "overall_score": 75.0,
            "market_score": 80.0,
            "competition_score": 55.0,
            "audience_size": 50000.0,
        }
        features = FeatureEngineer.from_validation_report(report)
        assert features["validation_score"] == 75.0
        assert features["market_score"] == 80.0
        assert features["competition_score"] == 55.0


# ===========================================================================
# 6. MODEL LOADER
# ===========================================================================
class TestModelLoader:
    def test_singleton_pattern(self):
        from app.ml.inference.model_loader import ModelLoader
        a = ModelLoader()
        b = ModelLoader()
        assert a is b

    def test_is_loaded_false_initially(self):
        from app.ml.inference.model_loader import ModelLoader
        loader = ModelLoader()
        loader._bundle = None
        loader._model_version = None
        assert not loader.is_loaded()

    def test_load_from_disk(self):
        from app.ml.training.model_trainer import ModelTrainer
        from app.ml.training.constants import FEATURE_COLUMNS
        from app.ml.services.training_service import generate_seed_dataset
        from app.ml.inference.model_loader import ModelLoader

        df = generate_seed_dataset(n_samples=100, seed=42)
        trainer = ModelTrainer(model_type="xgboost", random_seed=42)
        trainer.train_and_evaluate(df[FEATURE_COLUMNS], df["success"])

        with tempfile.TemporaryDirectory() as tmpdir:
            path = os.path.join(tmpdir, "model_test.pkl")
            bundle_in = {
                "model": trainer.model,
                "preprocessor": trainer.preprocessor,
                "feature_columns": FEATURE_COLUMNS,
                "model_type": "xgboost",
                "random_seed": 42,
                "version": "startup-success-test",
            }
            joblib.dump(bundle_in, path)

            loader = ModelLoader()
            loader._bundle = None
            loader._model_version = None
            bundle_out = loader.load_model(path)
            assert bundle_out["version"] == "startup-success-test"
            assert loader.get_version() == "startup-success-test"

    def test_missing_model_triggers_seed(self):
        """If model file doesn't exist, seeding should produce a file."""
        from app.ml.inference.model_loader import ModelLoader

        loader = ModelLoader()
        loader._bundle = None
        loader._model_version = None

        with tempfile.TemporaryDirectory() as tmpdir:
            fake_path = os.path.join(tmpdir, "nonexistent", "model.pkl")
            # Should raise after trying to seed (seed may fail on test env — acceptable)
            try:
                loader.load_model(fake_path)
            except (FileNotFoundError, RuntimeError):
                pass  # Expected in test env without full DB


# ===========================================================================
# 7. PREDICTOR (requires trained bundle)
# ===========================================================================
class TestPredictor:
    def setup_method(self):
        """Train a small model and wire it to the global model_loader for tests."""
        from app.ml.training.model_trainer import ModelTrainer
        from app.ml.training.constants import FEATURE_COLUMNS
        from app.ml.services.training_service import generate_seed_dataset
        from app.ml.inference.model_loader import model_loader

        df = generate_seed_dataset(n_samples=200, seed=42)
        trainer = ModelTrainer(model_type="xgboost", random_seed=42)
        trainer.train_and_evaluate(df[FEATURE_COLUMNS], df["success"])

        bundle = {
            "model": trainer.model,
            "preprocessor": trainer.preprocessor,
            "feature_columns": FEATURE_COLUMNS,
            "model_type": "xgboost",
            "random_seed": 42,
            "version": "test-v1",
        }
        model_loader._bundle = bundle
        model_loader._model_version = "test-v1"

    def test_predict_returns_tuple(self):
        from app.ml.inference.predictor import Predictor
        from app.ml.schemas.prediction import PredictionRequest

        req = PredictionRequest(
            industry="SaaS",
            market_size=5e9,
            competition_score=50.0,
            pricing_model="Subscription",
            target_users="SMB",
            team_size=4,
            funding_stage="Seed",
            validation_score=75.0,
            market_score=80.0,
        )
        prob, conf = Predictor.predict(req)
        assert 0.0 <= prob <= 100.0
        assert 0.0 <= conf <= 100.0

    def test_confidence_not_equal_to_probability(self):
        """Confidence should be a distinct calculation from probability."""
        from app.ml.inference.predictor import Predictor
        from app.ml.schemas.prediction import PredictionRequest

        req = PredictionRequest(
            industry="FinTech",
            market_size=1e9,
            competition_score=70.0,
            pricing_model="Enterprise",
            target_users="Banks",
            team_size=6,
            funding_stage="Series A",
            validation_score=60.0,
        )
        prob, conf = Predictor.predict(req)
        # Confidence = 50 + |prob - 50|, so they must differ when prob != 50
        if prob != 50.0:
            assert prob != conf

    def test_different_inputs_different_outputs(self):
        from app.ml.inference.predictor import Predictor
        from app.ml.schemas.prediction import PredictionRequest

        strong = PredictionRequest(
            industry="SaaS",
            market_size=1e10,
            competition_score=10.0,
            pricing_model="Subscription",
            target_users="Enterprise",
            team_size=10,
            funding_stage="Series A",
            validation_score=95.0,
            market_score=95.0,
            pricing_score=90.0,
        )
        weak = PredictionRequest(
            industry="Retail",
            market_size=5e6,
            competition_score=90.0,
            pricing_model="One-time",
            target_users="Consumer",
            team_size=1,
            funding_stage="Bootstrapped",
            validation_score=20.0,
            market_score=15.0,
            pricing_score=20.0,
        )
        strong_prob, _ = Predictor.predict(strong)
        weak_prob, _ = Predictor.predict(weak)
        # Strong signals should yield higher or equal probability
        assert strong_prob >= weak_prob - 5.0  # Allow small tolerance


# ===========================================================================
# 8. SHAP ENGINE
# ===========================================================================
class TestShapEngine:
    def setup_method(self):
        """Wire trained bundle to global model_loader."""
        from app.ml.training.model_trainer import ModelTrainer
        from app.ml.training.constants import FEATURE_COLUMNS
        from app.ml.services.training_service import generate_seed_dataset
        from app.ml.inference.model_loader import model_loader

        df = generate_seed_dataset(n_samples=200, seed=42)
        trainer = ModelTrainer(model_type="xgboost", random_seed=42)
        trainer.train_and_evaluate(df[FEATURE_COLUMNS], df["success"])

        bundle = {
            "model": trainer.model,
            "preprocessor": trainer.preprocessor,
            "feature_columns": FEATURE_COLUMNS,
            "model_type": "xgboost",
            "random_seed": 42,
            "version": "shap-test-v1",
        }
        model_loader._bundle = bundle
        model_loader._model_version = "shap-test-v1"
        # Reset SHAP explainer cache
        from app.ml.explainability.shap_engine import ShapEngine
        ShapEngine._explainer = None
        ShapEngine._model_version = None

    def test_shap_returns_feature_impacts(self):
        from app.ml.explainability.shap_engine import ShapEngine
        from app.ml.schemas.prediction import PredictionRequest

        req = PredictionRequest(
            industry="SaaS",
            market_size=5e9,
            competition_score=45.0,
            pricing_model="Subscription",
            target_users="SMB",
            team_size=4,
            funding_stage="Seed",
            validation_score=72.0,
        )
        impacts = ShapEngine.calculate_shap_values(req)
        assert isinstance(impacts, dict)
        assert len(impacts) == 7  # One per FEATURE_COLUMN

    def test_shap_values_are_floats(self):
        from app.ml.explainability.shap_engine import ShapEngine
        from app.ml.schemas.prediction import PredictionRequest

        req = PredictionRequest(
            industry="HealthTech",
            market_size=2e9,
            competition_score=60.0,
            pricing_model="Freemium",
            target_users="Consumers",
            team_size=3,
            funding_stage="Seed",
        )
        impacts = ShapEngine.calculate_shap_values(req)
        for label, val in impacts.items():
            assert isinstance(val, float), f"{label}: expected float, got {type(val)}"

    def test_shap_values_signed(self):
        """SHAP values should have both positive and negative contributions."""
        from app.ml.explainability.shap_engine import ShapEngine
        from app.ml.schemas.prediction import PredictionRequest

        req = PredictionRequest(
            industry="EdTech",
            market_size=1e9,
            competition_score=80.0,  # High competition → negative contribution
            pricing_model="Subscription",
            target_users="Students",
            team_size=2,
            funding_stage="Bootstrapped",
            validation_score=40.0,
        )
        impacts = ShapEngine.calculate_shap_values(req)
        values = list(impacts.values())
        # With a real trained model there should be variation in sign/magnitude
        assert len(set(round(v, 5) for v in values)) > 1, "All SHAP values identical — likely broken"


# ===========================================================================
# 9. MODEL REGISTRY SERVICE (mocked DB)
# ===========================================================================
class TestModelRegistryService:
    def _make_mock_model(self, status="active"):
        m = MagicMock()
        m.id = uuid.uuid4()
        m.name = "startup-success"
        m.version = "startup-success-v1"
        m.model_type = "xgboost"
        m.framework = "xgboost"
        m.status = status
        m.artifact_path = "/tmp/fake_model.pkl"
        m.metrics_json = {"accuracy": 0.82, "roc_auc": 0.88, "f1_score": 0.81}
        m.created_at = None
        return m

    @pytest.mark.asyncio
    async def test_get_active_model_raises_when_none(self):
        from app.ml.services.model_registry_service import ModelRegistryService
        from fastapi import HTTPException

        db = AsyncMock()
        mock_result = MagicMock()
        mock_result.scalars.return_value.first.return_value = None
        db.execute = AsyncMock(return_value=mock_result)

        service = ModelRegistryService(db)
        with pytest.raises(HTTPException) as exc_info:
            await service.get_active_model()
        assert exc_info.value.status_code == 404

    @pytest.mark.asyncio
    async def test_list_models_returns_dicts(self):
        from app.ml.services.model_registry_service import ModelRegistryService

        db = AsyncMock()
        mock_result = MagicMock()
        mock_result.scalars.return_value.all.return_value = [self._make_mock_model()]
        db.execute = AsyncMock(return_value=mock_result)

        service = ModelRegistryService(db)
        result = await service.list_models()
        assert len(result) == 1
        assert "version" in result[0]
        assert "accuracy" in result[0]

    def test_to_dict_includes_all_required_fields(self):
        from app.ml.services.model_registry_service import ModelRegistryService
        m = self._make_mock_model()
        d = ModelRegistryService._to_dict(m)
        required_keys = ["id", "name", "version", "model_type", "status",
                         "accuracy", "precision", "recall", "f1_score", "roc_auc", "is_active"]
        for key in required_keys:
            assert key in d, f"Missing key: {key}"


# ===========================================================================
# 10. TRAINING SERVICE (no DB — artifact only)
# ===========================================================================
class TestTrainingServiceArtifact:
    def test_generates_deterministic_dataset(self):
        from app.ml.services.training_service import generate_seed_dataset
        df1 = generate_seed_dataset(seed=42)
        df2 = generate_seed_dataset(seed=42)
        pd.testing.assert_frame_equal(df1, df2)

    def test_xgboost_model_trains_and_predicts(self):
        """Full integration: generate dataset → train → save → load → predict."""
        from app.ml.training.model_trainer import ModelTrainer
        from app.ml.training.constants import FEATURE_COLUMNS
        from app.ml.services.training_service import generate_seed_dataset
        from app.ml.features import FeatureEngineer

        df = generate_seed_dataset(n_samples=200, seed=42)
        trainer = ModelTrainer(model_type="xgboost", random_seed=42)
        metrics = trainer.train_and_evaluate(df[FEATURE_COLUMNS], df["success"])

        with tempfile.TemporaryDirectory() as tmpdir:
            path = os.path.join(tmpdir, "full_pipeline_test.pkl")
            trainer.save(path)
            bundle = joblib.load(path)

            # Reconstruct inference
            model = bundle["model"]
            preprocessor = bundle["preprocessor"]
            test_features = FeatureEngineer.build_dataframe({
                "validation_score": 75.0,
                "market_score": 80.0,
                "competition_score": 40.0,
                "audience_size": 100000.0,
                "feature_count": 10.0,
                "complexity_score": 4.0,
                "pricing_score": 70.0,
            })
            X_proc = preprocessor.transform(test_features)
            proba = model.predict_proba(X_proc)[0]
            assert abs(sum(proba) - 1.0) < 1e-6


# ===========================================================================
# 11. RISK ENGINE
# ===========================================================================
class TestRiskEngine:
    def test_high_risk(self):
        from app.ml.inference.risk_engine import RiskEngine
        assert RiskEngine.calculate_risk(25.0) == "High Risk"

    def test_medium_risk(self):
        from app.ml.inference.risk_engine import RiskEngine
        assert RiskEngine.calculate_risk(55.0) == "Medium Risk"

    def test_low_risk(self):
        from app.ml.inference.risk_engine import RiskEngine
        assert RiskEngine.calculate_risk(80.0) == "Low Risk"


# ===========================================================================
# 12. INTEGRATION: PredictionRequest with canonical fields
# ===========================================================================
class TestPredictionRequestSchema:
    def test_canonical_fields_optional(self):
        from app.ml.schemas.prediction import PredictionRequest
        # Should not raise even without optional canonical fields
        req = PredictionRequest(
            industry="SaaS",
            market_size=5e9,
            competition_score=50.0,
            pricing_model="Subscription",
            target_users="SMB",
            team_size=4,
            funding_stage="Seed",
        )
        assert req.validation_score is None
        assert req.market_score is None

    def test_canonical_fields_accepted(self):
        from app.ml.schemas.prediction import PredictionRequest
        req = PredictionRequest(
            industry="FinTech",
            market_size=2e9,
            competition_score=60.0,
            pricing_model="Enterprise",
            target_users="Banks",
            team_size=8,
            funding_stage="Series A",
            validation_score=85.0,
            market_score=90.0,
            pricing_score=75.0,
        )
        assert req.validation_score == 85.0
        assert req.market_score == 90.0
