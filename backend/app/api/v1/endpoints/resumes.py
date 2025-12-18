from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import shutil
from datetime import datetime

from app.db.session import get_db
from app.db.models import Resume
from app.schemas.resume import ResumeResponse, ResumeList, ResumeParsed
from app.services.resume_parser import resume_parser
from app.services.gemini_service import gemini_service
from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.post("/upload", response_model=ResumeResponse, status_code=201)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload and parse a resume file
    
    - **file**: Resume file (PDF, DOCX, DOC, or TXT)
    """
    # Validate file extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type {file_ext} not allowed. Allowed types: {settings.ALLOWED_EXTENSIONS}"
        )
    
    # Validate file size
    file.file.seek(0, 2)  # Seek to end
    file_size = file.file.tell()
    file.file.seek(0)  # Seek back to beginning
    
    if file_size > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Maximum size: {settings.MAX_FILE_SIZE / 1024 / 1024}MB"
        )
    
    # Create unique filename
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    unique_filename = f"{timestamp}_{file.filename}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    
    # Ensure upload directory exists
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    try:
        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        logger.info(f"Saved resume file: {file_path}")
        
        # Extract text from file
        resume_text = resume_parser.extract_text(file_path, file_ext)
        
        if not resume_text or len(resume_text) < 50:
            raise HTTPException(
                status_code=400,
                detail="Could not extract sufficient text from resume. Please ensure the file contains readable text."
            )
        
        # Parse resume using Gemini
        parsed_data = await gemini_service.parse_resume(resume_text)
        
        # Create resume record
        resume = Resume(
            candidate_name=parsed_data.get("candidate_name"),
            email=parsed_data.get("email"),
            phone=parsed_data.get("phone"),
            location=parsed_data.get("location"),
            file_name=file.filename,
            file_path=file_path,
            file_type=file_ext,
            raw_text=resume_text,
            skills=parsed_data.get("skills", []),
            education=parsed_data.get("education", []),
            experience=parsed_data.get("experience", []),
            certifications=parsed_data.get("certifications", []),
            total_experience_years=parsed_data.get("total_experience_years", 0.0),
            summary=parsed_data.get("summary"),
            uploaded_by="system"
        )
        
        db.add(resume)
        db.commit()
        db.refresh(resume)
        
        logger.info(f"Created resume record with ID: {resume.id}")
        return resume
        
    except HTTPException:
        # Clean up file if there was an error
        if os.path.exists(file_path):
            os.remove(file_path)
        raise
    except Exception as e:
        # Clean up file if there was an error
        if os.path.exists(file_path):
            os.remove(file_path)
        logger.error(f"Error processing resume: {e}")
        raise HTTPException(status_code=500, detail=f"Error processing resume: {str(e)}")


@router.get("", response_model=ResumeList)
def list_resumes(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """
    List all resumes with pagination
    
    - **skip**: Number of records to skip (default: 0)
    - **limit**: Maximum number of records to return (default: 100)
    """
    total = db.query(Resume).count()
    resumes = db.query(Resume).order_by(Resume.created_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total,
        "items": resumes
    }


@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(
    resume_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific resume by ID
    
    - **resume_id**: ID of the resume to retrieve
    """
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    return resume


@router.delete("/{resume_id}", status_code=204)
def delete_resume(
    resume_id: int,
    db: Session = Depends(get_db)
):
    """
    Delete a resume
    
    - **resume_id**: ID of the resume to delete
    """
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    # Delete file from filesystem
    if os.path.exists(resume.file_path):
        try:
            os.remove(resume.file_path)
            logger.info(f"Deleted resume file: {resume.file_path}")
        except Exception as e:
            logger.error(f"Error deleting file: {e}")
    
    db.delete(resume)
    db.commit()
    
    return None


@router.get("/search/by-skills")
def search_resumes_by_skills(
    skills: str,
    db: Session = Depends(get_db)
):
    """
    Search resumes by skills (comma-separated)
    
    - **skills**: Comma-separated list of skills to search for
    """
    skill_list = [s.strip().lower() for s in skills.split(",")]
    
    # Query resumes and filter by skills (this is a simple implementation)
    all_resumes = db.query(Resume).all()
    matching_resumes = []
    
    for resume in all_resumes:
        if resume.skills:
            resume_skills = [s.lower() for s in resume.skills]
            if any(skill in resume_skills for skill in skill_list):
                matching_resumes.append(resume)
    
    return {
        "total": len(matching_resumes),
        "items": matching_resumes
    }
