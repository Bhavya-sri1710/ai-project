from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List

from app.db.session import get_db
from app.db.models import ScreeningResult, Resume, Job
from app.schemas.screening import (
    ScreeningRequest,
    BatchScreeningRequest,
    ScreeningResultResponse,
    ScreeningResultList
)
from app.services.screening_service import screening_service
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.post("/screen", response_model=ScreeningResultResponse)
async def screen_resume(
    request: ScreeningRequest,
    db: Session = Depends(get_db)
):
    """
    Screen a single resume against a job posting
    
    - **job_id**: ID of the job posting
    - **resume_id**: ID of the resume to screen
    """
    try:
        result = await screening_service.screen_resume_for_job(
            db=db,
            resume_id=request.resume_id,
            job_id=request.job_id,
            screened_by="system"
        )
        
        # Add job and resume info to response
        response_data = ScreeningResultResponse.model_validate(result)
        response_data.job_title = result.job.title if result.job else None
        response_data.candidate_name = result.resume.candidate_name if result.resume else None
        
        return response_data
        
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.error(f"Error screening resume: {e}")
        raise HTTPException(status_code=500, detail=f"Error screening resume: {str(e)}")


@router.post("/batch", response_model=ScreeningResultList)
async def batch_screen_resumes(
    request: BatchScreeningRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """
    Screen multiple resumes against a job posting
    
    - **job_id**: ID of the job posting
    - **resume_ids**: List of resume IDs to screen
    """
    try:
        results = await screening_service.batch_screen_resumes(
            db=db,
            resume_ids=request.resume_ids,
            job_id=request.job_id,
            screened_by="system"
        )
        
        # Add job and resume info to responses
        response_items = []
        for result in results:
            response_data = ScreeningResultResponse.model_validate(result)
            response_data.job_title = result.job.title if result.job else None
            response_data.candidate_name = result.resume.candidate_name if result.resume else None
            response_items.append(response_data)
        
        return {
            "total": len(response_items),
            "items": response_items
        }
        
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        logger.error(f"Error in batch screening: {e}")
        raise HTTPException(status_code=500, detail=f"Error in batch screening: {str(e)}")


@router.get("/results/{job_id}", response_model=ScreeningResultList)
def get_job_screening_results(
    job_id: int,
    skip: int = 0,
    limit: int = 100,
    min_score: float = 0,
    db: Session = Depends(get_db)
):
    """
    Get all screening results for a specific job
    
    - **job_id**: ID of the job posting
    - **skip**: Number of records to skip (default: 0)
    - **limit**: Maximum number of records to return (default: 100)
    - **min_score**: Minimum overall score filter (default: 0)
    """
    # Verify job exists
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    query = db.query(ScreeningResult).filter(
        ScreeningResult.job_id == job_id,
        ScreeningResult.overall_score >= min_score
    )
    
    total = query.count()
    results = query.order_by(ScreeningResult.overall_score.desc()).offset(skip).limit(limit).all()
    
    # Add job and resume info to responses
    response_items = []
    for result in results:
        response_data = ScreeningResultResponse.model_validate(result)
        response_data.job_title = result.job.title if result.job else None
        response_data.candidate_name = result.resume.candidate_name if result.resume else None
        response_items.append(response_data)
    
    return {
        "total": total,
        "items": response_items
    }


@router.get("/result/{result_id}", response_model=ScreeningResultResponse)
def get_screening_result(
    result_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific screening result by ID
    
    - **result_id**: ID of the screening result
    """
    result = db.query(ScreeningResult).filter(ScreeningResult.id == result_id).first()
    if not result:
        raise HTTPException(status_code=404, detail="Screening result not found")
    
    response_data = ScreeningResultResponse.model_validate(result)
    response_data.job_title = result.job.title if result.job else None
    response_data.candidate_name = result.resume.candidate_name if result.resume else None
    
    return response_data


@router.delete("/result/{result_id}", status_code=204)
def delete_screening_result(
    result_id: int,
    db: Session = Depends(get_db)
):
    """
    Delete a screening result
    
    - **result_id**: ID of the screening result to delete
    """
    result = db.query(ScreeningResult).filter(ScreeningResult.id == result_id).first()
    if not result:
        raise HTTPException(status_code=404, detail="Screening result not found")
    
    db.delete(result)
    db.commit()
    
    logger.info(f"Deleted screening result ID: {result_id}")
    return None


@router.get("/resume/{resume_id}", response_model=ScreeningResultList)
def get_resume_screening_results(
    resume_id: int,
    db: Session = Depends(get_db)
):
    """
    Get all screening results for a specific resume
    
    - **resume_id**: ID of the resume
    """
    # Verify resume exists
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    results = db.query(ScreeningResult).filter(
        ScreeningResult.resume_id == resume_id
    ).order_by(ScreeningResult.overall_score.desc()).all()
    
    # Add job and resume info to responses
    response_items = []
    for result in results:
        response_data = ScreeningResultResponse.model_validate(result)
        response_data.job_title = result.job.title if result.job else None
        response_data.candidate_name = result.resume.candidate_name if result.resume else None
        response_items.append(response_data)
    
    return {
        "total": len(response_items),
        "items": response_items
    }
