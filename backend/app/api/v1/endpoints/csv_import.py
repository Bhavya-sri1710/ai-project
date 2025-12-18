"""
CSV Import API Endpoints
Handles bulk job import from CSV files
"""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import Dict
from app.db.session import get_db
from app.services.csv_import_service import csv_import_service
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.post("/upload", response_model=Dict)
async def upload_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload and import jobs from CSV file
    
    - **file**: CSV file with job data
    
    Expected CSV format:
    - JobID (optional): External job ID
    - Title: Job title (required)
    - ExperienceLevel: Entry/Mid/Senior level (required)
    - YearsOfExperience: Years range (e.g., "0-1", "3+", "5-8")
    - Skills: Semicolon-separated skills (required)
    - Responsibilities: Job responsibilities (required)
    - Keywords: Keywords for search (required)
    """
    try:
        # Validate file type
        if not file.filename.endswith('.csv'):
            raise HTTPException(
                status_code=400,
                detail="Invalid file type. Please upload a CSV file."
            )
        
        # Read file content
        content = await file.read()
        file_content = content.decode('utf-8-sig')  # Handle BOM if present
        
        logger.info(f"Processing CSV file: {file.filename}")
        
        # Parse CSV content
        jobs_data = await csv_import_service.parse_csv_content(file_content)
        
        if not jobs_data:
            raise HTTPException(
                status_code=400,
                detail="No valid jobs found in CSV file"
            )
        
        # Import jobs to database
        stats = await csv_import_service.import_jobs_to_db(db, jobs_data)
        
        return {
            "success": True,
            "message": f"Successfully processed {stats['total']} jobs",
            "statistics": {
                "total_rows": stats['total'],
                "created": stats['created'],
                "updated": stats['updated'],
                "failed": stats['failed']
            },
            "errors": stats['errors'][:10]  # Return first 10 errors if any
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error processing CSV upload: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process CSV file: {str(e)}"
        )


@router.post("/parse-preview", response_model=Dict)
async def preview_csv(
    file: UploadFile = File(...)
):
    """
    Preview CSV file without importing to database
    
    - **file**: CSV file to preview
    
    Returns first 5 parsed jobs for review before import
    """
    try:
        # Validate file type
        if not file.filename.endswith('.csv'):
            raise HTTPException(
                status_code=400,
                detail="Invalid file type. Please upload a CSV file."
            )
        
        # Read file content
        content = await file.read()
        file_content = content.decode('utf-8-sig')
        
        # Parse CSV content
        jobs_data = await csv_import_service.parse_csv_content(file_content)
        
        return {
            "success": True,
            "total_jobs": len(jobs_data),
            "preview": jobs_data[:5],  # Return first 5 jobs
            "message": f"Found {len(jobs_data)} valid jobs in CSV"
        }
        
    except Exception as e:
        logger.error(f"Error previewing CSV: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to preview CSV file: {str(e)}"
        )


@router.get("/template")
async def download_template():
    """
    Get CSV template format for job import
    
    Returns example CSV structure
    """
    template = {
        "format": "CSV",
        "required_columns": [
            "Title",
            "ExperienceLevel", 
            "Skills",
            "Responsibilities",
            "Keywords"
        ],
        "optional_columns": [
            "JobID",
            "YearsOfExperience"
        ],
        "example_rows": [
            {
                "JobID": "NET-F-001",
                "Title": ".NET Developer",
                "ExperienceLevel": "Fresher",
                "YearsOfExperience": "0-1",
                "Skills": "C#; ASP.NET; SQL Server; Entity Framework",
                "Responsibilities": "Develop web applications; Write clean code; Follow best practices",
                "Keywords": ".NET; C#; ASP.NET; Backend Development"
            },
            {
                "JobID": "AI-E-010",
                "Title": "AI Engineer",
                "ExperienceLevel": "Experienced",
                "YearsOfExperience": "3+",
                "Skills": "Python; TensorFlow; PyTorch; NLP; Deep Learning",
                "Responsibilities": "Design AI models; Deploy ML pipelines; Optimize performance",
                "Keywords": "AI; Machine Learning; Deep Learning; Python"
            }
        ],
        "notes": [
            "Skills should be semicolon-separated",
            "YearsOfExperience can be ranges (0-1, 3-5) or open-ended (3+)",
            "ExperienceLevel: Fresher, Entry-Level, Mid-Level, Senior, Experienced",
            "CSV file should use UTF-8 encoding"
        ]
    }
    
    return template
