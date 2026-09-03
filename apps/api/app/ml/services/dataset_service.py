import os
import uuid
from typing import List, Dict, Any, Tuple
from fastapi import UploadFile, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
import pandas as pd
from datetime import datetime

from app.ml.repositories.dataset_repository import DatasetRepository
from app.ml.utils.file_parser import FileParser
from app.ml.services.validation_service import DatasetValidationService
from app.ml.services.preprocessing_service import DatasetPreprocessingService

class DatasetService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repository = DatasetRepository(session)
        
        # Ensure directories exist
        self.uploads_dir = "app/ml/datasets/uploads"
        self.processed_dir = "app/ml/datasets/processed"
        os.makedirs(self.uploads_dir, exist_ok=True)
        os.makedirs(self.processed_dir, exist_ok=True)

    async def upload_dataset(self, organization_id: uuid.UUID, file: UploadFile, project_id: uuid.UUID = None) -> Dict[str, Any]:
        """Handles uploading and initial validation of a dataset."""
        df, parse_error = await FileParser.parse_upload(file)
        if parse_error:
            raise HTTPException(status_code=400, detail=parse_error)

        # Validate
        schema_valid, schema_error, valid_df, invalid_df, logs = DatasetValidationService.validate_uploaded_dataset(df)
        if not schema_valid:
            raise HTTPException(status_code=400, detail=schema_error)

        total_rows = len(df)
        valid_rows = len(valid_df)
        invalid_rows = len(invalid_df)

        # Save raw file locally
        file_id = uuid.uuid4()
        original_format = FileParser.SUPPORTED_TYPES[file.content_type]
        raw_filename = f"{file_id}.{original_format}"
        raw_filepath = os.path.join(self.uploads_dir, raw_filename)
        
        # Save based on type
        if original_format == "csv":
            df.to_csv(raw_filepath, index=False)
        elif original_format == "xlsx":
            df.to_excel(raw_filepath, index=False)
        elif original_format == "json":
            df.to_json(raw_filepath, orient="records")

        # Create DB record
        upload_data = {
            "organization_id": organization_id,
            "project_id": project_id,
            "filename": raw_filename,
            "original_format": original_format,
            "total_rows": total_rows,
            "valid_rows": valid_rows,
            "invalid_rows": invalid_rows,
            "upload_status": "uploaded"
        }
        
        upload_record = await self.repository.create_upload(upload_data)

        # Insert validation logs if any
        if logs:
            await self.repository.add_validation_logs(upload_record.id, logs)

        return {
            "id": str(upload_record.id),
            "message": "Dataset uploaded and validated successfully.",
            "total_rows": total_rows,
            "valid_rows": valid_rows,
            "invalid_rows": invalid_rows,
            "validation_errors": len(logs)
        }

    async def process_dataset(self, upload_id: uuid.UUID, options: dict) -> Dict[str, Any]:
        """Runs the preprocessing pipeline on an uploaded dataset."""
        upload_record = await self.repository.get_upload(upload_id)
        if not upload_record:
            raise HTTPException(status_code=404, detail="Dataset upload not found.")
        
        if upload_record.upload_status == "processed":
            raise HTTPException(status_code=400, detail="Dataset has already been processed.")

        # Load raw file
        raw_filepath = os.path.join(self.uploads_dir, upload_record.filename)
        if not os.path.exists(raw_filepath):
            raise HTTPException(status_code=500, detail="Raw dataset file missing from storage.")

        if upload_record.original_format == "csv":
            df = pd.read_csv(raw_filepath)
        elif upload_record.original_format == "xlsx":
            df = pd.read_excel(raw_filepath)
        elif upload_record.original_format == "json":
            df = pd.read_json(raw_filepath)
        else:
            raise HTTPException(status_code=500, detail="Unknown file format.")

        # Re-validate to get valid rows only
        _, _, valid_df, invalid_df, _ = DatasetValidationService.validate_uploaded_dataset(df)

        if valid_df.empty:
            raise HTTPException(status_code=400, detail="No valid rows to process.")

        # Preprocess
        processed_df, preprocessing_steps = DatasetPreprocessingService.process(
            df=valid_df,
            numeric_strategy=options.get("fill_missing_numeric", "mean"),
            categorical_strategy=options.get("fill_missing_categorical", "mode"),
            normalization_strategy=options.get("normalization_strategy", "standard")
        )

        # Generate Report
        report = DatasetPreprocessingService.generate_data_quality_report(df, valid_df, invalid_df)

        # Save processed dataset
        processed_filename = f"processed_{upload_id}.parquet"
        processed_filepath = os.path.join(self.processed_dir, processed_filename)
        
        # Requires pyarrow for parquet, so we'll just save as CSV to avoid adding pyarrow dep if not strictly needed
        processed_csv = f"processed_{upload_id}.csv"
        processed_filepath_csv = os.path.join(self.processed_dir, processed_csv)
        processed_df.to_csv(processed_filepath_csv, index=False)

        # Update DB
        processed_record = await self.repository.create_processed_dataset({
            "dataset_upload_id": upload_record.id,
            "processed_file_path": processed_filepath_csv,
            "preprocessing_steps": preprocessing_steps,
            "feature_count": len(processed_df.columns),
            "row_count": len(processed_df)
        })

        await self.repository.update_upload_status(upload_record.id, "processed")

        return {
            "message": "Dataset processed successfully.",
            "processed_dataset_id": str(processed_record.id),
            "report": report
        }

    async def get_dataset_report(self, upload_id: uuid.UUID) -> Dict[str, Any]:
        """Re-generates or retrieves the data quality report for an upload."""
        upload_record = await self.repository.get_upload(upload_id)
        if not upload_record:
            raise HTTPException(status_code=404, detail="Dataset not found.")

        raw_filepath = os.path.join(self.uploads_dir, upload_record.filename)
        if not os.path.exists(raw_filepath):
            raise HTTPException(status_code=500, detail="Raw dataset file missing from storage.")

        if upload_record.original_format == "csv":
            df = pd.read_csv(raw_filepath)
        elif upload_record.original_format == "xlsx":
            df = pd.read_excel(raw_filepath)
        elif upload_record.original_format == "json":
            df = pd.read_json(raw_filepath)
        
        _, _, valid_df, invalid_df, _ = DatasetValidationService.validate_uploaded_dataset(df)
        report = DatasetPreprocessingService.generate_data_quality_report(df, valid_df, invalid_df)
        return report

    async def list_datasets(self, organization_id: uuid.UUID, skip: int = 0, limit: int = 100) -> List[Any]:
        return await self.repository.list_uploads(organization_id, skip, limit)

    async def get_dataset(self, upload_id: uuid.UUID) -> Any:
        record = await self.repository.get_upload(upload_id)
        if not record:
            raise HTTPException(status_code=404, detail="Dataset not found")
        return record

    async def delete_dataset(self, upload_id: uuid.UUID) -> bool:
        record = await self.repository.get_upload(upload_id)
        if not record:
            raise HTTPException(status_code=404, detail="Dataset not found")
            
        # Delete local files
        raw_filepath = os.path.join(self.uploads_dir, record.filename)
        if os.path.exists(raw_filepath):
            os.remove(raw_filepath)

        for processed in record.processed_datasets:
            if os.path.exists(processed.processed_file_path):
                os.remove(processed.processed_file_path)

        return await self.repository.delete_upload(upload_id)
