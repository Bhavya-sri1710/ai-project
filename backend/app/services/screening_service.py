from sqlalchemy.orm import Session
from typing import Dict, List
from app.db.models import Resume, Job, ScreeningResult, ScreeningStatus
from app.services.gemini_service import gemini_service
from app.core.logging import get_logger

logger = get_logger(__name__)


class ScreeningService:
    """Service for screening resumes against job requirements"""
    
    @staticmethod
    async def screen_resume_for_job(
        db: Session,
        resume_id: int,
        job_id: int,
        screened_by: str = None
    ) -> ScreeningResult:
        """
        Screen a single resume against a job posting
        
        Args:
            db: Database session
            resume_id: ID of the resume to screen
            job_id: ID of the job to screen against
            screened_by: User who initiated the screening
            
        Returns:
            ScreeningResult object
        """
        # Get resume and job
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume:
            raise ValueError(f"Resume with ID {resume_id} not found")
        
        job = db.query(Job).filter(Job.id == job_id).first()
        if not job:
            raise ValueError(f"Job with ID {job_id} not found")
        
        # Check if screening already exists
        existing = db.query(ScreeningResult).filter(
            ScreeningResult.resume_id == resume_id,
            ScreeningResult.job_id == job_id
        ).first()
        
        if existing:
            logger.info(f"Screening already exists for resume {resume_id} and job {job_id}, updating...")
            db.delete(existing)
            db.commit()
        
        # Create screening result with pending status
        screening_result = ScreeningResult(
            resume_id=resume_id,
            job_id=job_id,
            status=ScreeningStatus.IN_PROGRESS,
            overall_score=0,
            skill_match_score=0,
            experience_score=0,
            education_score=0,
            other_score=0,
            screened_by=screened_by
        )
        db.add(screening_result)
        db.commit()
        
        try:
            # Prepare resume data
            resume_data = {
                "candidate_name": resume.candidate_name,
                "email": resume.email,
                "phone": resume.phone,
                "location": resume.location,
                "skills": resume.skills or [],
                "education": resume.education or [],
                "experience": resume.experience or [],
                "certifications": resume.certifications or [],
                "total_experience_years": resume.total_experience_years or 0.0
            }
            
            # Screen using Gemini
            screening_data = await gemini_service.screen_resume(
                resume_data=resume_data,
                job_description=job.description,
                required_skills=job.required_skills or [],
                preferred_skills=job.preferred_skills or [],
                min_experience=job.min_experience_years or 0,
                required_education=job.required_education
            )
            
            # Calculate weighted overall score
            skill_score = screening_data.get("skill_match_score", 50)
            exp_score = screening_data.get("experience_score", 50)
            edu_score = screening_data.get("education_score", 50)
            other_score = screening_data.get("other_score", 50)
            
            overall_score = (
                skill_score * job.skill_weight +
                exp_score * job.experience_weight +
                edu_score * job.education_weight +
                other_score * job.other_weight
            )
            
            # Update screening result
            screening_result.overall_score = round(overall_score, 2)
            screening_result.skill_match_score = round(skill_score, 2)
            screening_result.experience_score = round(exp_score, 2)
            screening_result.education_score = round(edu_score, 2)
            screening_result.other_score = round(other_score, 2)
            
            screening_result.matched_skills = screening_data.get("matched_skills", [])
            screening_result.missing_skills = screening_data.get("missing_skills", [])
            screening_result.skill_analysis = screening_data.get("skill_analysis", "")
            screening_result.experience_analysis = screening_data.get("experience_analysis", "")
            screening_result.education_analysis = screening_data.get("education_analysis", "")
            screening_result.ai_summary = screening_data.get("ai_summary", "")
            screening_result.recommendation = screening_data.get("recommendation", "consider")
            screening_result.strengths = screening_data.get("strengths", [])
            screening_result.weaknesses = screening_data.get("weaknesses", [])
            
            screening_result.status = ScreeningStatus.COMPLETED
            
            db.commit()
            db.refresh(screening_result)
            
            logger.info(f"Successfully screened resume {resume_id} for job {job_id}. Score: {overall_score}")
            return screening_result
            
        except Exception as e:
            logger.error(f"Error screening resume {resume_id} for job {job_id}: {e}")
            screening_result.status = ScreeningStatus.FAILED
            db.commit()
            raise
    
    @staticmethod
    async def batch_screen_resumes(
        db: Session,
        resume_ids: List[int],
        job_id: int,
        screened_by: str = None
    ) -> List[ScreeningResult]:
        """
        Screen multiple resumes against a job posting
        
        Args:
            db: Database session
            resume_ids: List of resume IDs to screen
            job_id: ID of the job to screen against
            screened_by: User who initiated the screening
            
        Returns:
            List of ScreeningResult objects
        """
        results = []
        for resume_id in resume_ids:
            try:
                result = await ScreeningService.screen_resume_for_job(
                    db=db,
                    resume_id=resume_id,
                    job_id=job_id,
                    screened_by=screened_by
                )
                results.append(result)
            except Exception as e:
                logger.error(f"Failed to screen resume {resume_id}: {e}")
                continue
        
        return results


screening_service = ScreeningService()
