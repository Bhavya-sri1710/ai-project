from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.db.session import get_db
from app.db.models import Job, JobStatus
from app.schemas.job import JobCreate, JobUpdate, JobResponse, JobList
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.post("", response_model=JobResponse, status_code=201)
def create_job(
    job_data: JobCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new job posting
    
    - **job_data**: Job information including requirements and screening criteria
    """
    # Validate weights sum to 1.0
    total_weight = (
        job_data.skill_weight +
        job_data.experience_weight +
        job_data.education_weight +
        job_data.other_weight
    )
    
    if abs(total_weight - 1.0) > 0.01:  # Allow small floating point errors
        raise HTTPException(
            status_code=400,
            detail=f"Screening weights must sum to 1.0, got {total_weight}"
        )
    
    job = Job(
        title=job_data.title,
        description=job_data.description,
        company=job_data.company,
        location=job_data.location,
        employment_type=job_data.employment_type,
        required_skills=job_data.required_skills,
        preferred_skills=job_data.preferred_skills,
        min_experience_years=job_data.min_experience_years,
        max_experience_years=job_data.max_experience_years,
        required_education=job_data.required_education,
        skill_weight=job_data.skill_weight,
        experience_weight=job_data.experience_weight,
        education_weight=job_data.education_weight,
        other_weight=job_data.other_weight,
        status=job_data.status,
        created_by="system"
    )
    
    db.add(job)
    db.commit()
    db.refresh(job)
    
    logger.info(f"Created job posting: {job.title} (ID: {job.id})")
    return job


@router.get("", response_model=JobList)
def list_jobs(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """
    List all job postings with pagination
    
    - **skip**: Number of records to skip (default: 0)
    - **limit**: Maximum number of records to return (default: 100)
    - **status**: Filter by job status (optional)
    """
    query = db.query(Job)
    
    if status:
        query = query.filter(Job.status == status)
    
    total = query.count()
    jobs = query.order_by(Job.created_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "items": jobs
    }


@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    job_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific job posting by ID
    
    - **job_id**: ID of the job to retrieve
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    return job


@router.put("/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    job_data: JobUpdate,
    db: Session = Depends(get_db)
):
    """
    Update a job posting
    
    - **job_id**: ID of the job to update
    - **job_data**: Updated job information
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Update fields if provided
    update_data = job_data.model_dump(exclude_unset=True)
    
    # Validate weights if any weight is being updated
    if any(k in update_data for k in ['skill_weight', 'experience_weight', 'education_weight', 'other_weight']):
        skill_w = update_data.get('skill_weight', job.skill_weight)
        exp_w = update_data.get('experience_weight', job.experience_weight)
        edu_w = update_data.get('education_weight', job.education_weight)
        other_w = update_data.get('other_weight', job.other_weight)
        
        total_weight = skill_w + exp_w + edu_w + other_w
        if abs(total_weight - 1.0) > 0.01:
            raise HTTPException(
                status_code=400,
                detail=f"Screening weights must sum to 1.0, got {total_weight}"
            )
    
    for field, value in update_data.items():
        setattr(job, field, value)
    
    db.commit()
    db.refresh(job)
    
    logger.info(f"Updated job posting: {job.title} (ID: {job.id})")
    return job


@router.delete("/{job_id}", status_code=204)
def delete_job(
    job_id: int,
    db: Session = Depends(get_db)
):
    """
    Delete a job posting
    
    - **job_id**: ID of the job to delete
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    db.delete(job)
    db.commit()
    
    logger.info(f"Deleted job posting: {job.title} (ID: {job.id})")
    return None


@router.post("/{job_id}/activate", response_model=JobResponse)
def activate_job(
    job_id: int,
    db: Session = Depends(get_db)
):
    """
    Activate a job posting (change status to ACTIVE)
    
    - **job_id**: ID of the job to activate
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job.status = JobStatus.ACTIVE
    db.commit()
    db.refresh(job)
    
    logger.info(f"Activated job posting: {job.title} (ID: {job.id})")
    return job


@router.post("/{job_id}/close", response_model=JobResponse)
def close_job(
    job_id: int,
    db: Session = Depends(get_db)
):
    """
    Close a job posting (change status to CLOSED)
    
    - **job_id**: ID of the job to close
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job.status = JobStatus.CLOSED
    db.commit()
    db.refresh(job)
    
    logger.info(f"Closed job posting: {job.title} (ID: {job.id})")
    return job
