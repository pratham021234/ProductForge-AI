import pandas as pd
import json
import os
from typing import Optional, Tuple
from fastapi import UploadFile

class FileParser:
    SUPPORTED_TYPES = {
        "text/csv": "csv",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
        "application/json": "json"
    }

    @staticmethod
    async def parse_upload(file: UploadFile, max_size_mb: int = 50) -> Tuple[Optional[pd.DataFrame], Optional[str]]:
        """Parses an uploaded file into a Pandas DataFrame."""
        if file.content_type not in FileParser.SUPPORTED_TYPES:
            return None, f"Unsupported file type: {file.content_type}. Must be CSV, XLSX, or JSON."

        file_format = FileParser.SUPPORTED_TYPES[file.content_type]
        
        # Read content to memory (for size validation)
        content = await file.read()
        size_mb = len(content) / (1024 * 1024)
        if size_mb > max_size_mb:
            return None, f"File too large. Max size is {max_size_mb}MB."
        if len(content) == 0:
            return None, "File is empty."

        # Reset pointer for pandas
        await file.seek(0)

        try:
            if file_format == "csv":
                df = pd.read_csv(file.file)
            elif file_format == "xlsx":
                df = pd.read_excel(file.file)
            elif file_format == "json":
                df = pd.read_json(file.file)
            else:
                return None, "Unknown format"
                
            # Rename columns to lowercase and replace spaces with underscores
            df.columns = df.columns.str.lower().str.replace(' ', '_')
            return df, None
        except Exception as e:
            return None, f"Failed to parse file: {str(e)}"
