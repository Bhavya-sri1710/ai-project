"""
Smart Matching API Endpoints
AI-powered job-resume matching with career recommendations
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional, Dict
from pydantic import BaseModel

from app.db.session import get_db
from app.db.models import Resume
from app.services.smart_matching_service import smart_matching_service
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()


# Request/Response Models
class JobMatchResponse(BaseModel):
    job_id: int
    job_title: str
    company: Optional[str]
    location: Optional[str]
    department: Optional[str]
    experience_level: Optional[str]
    overall_match_score: float
    skill_match_score: float
    experience_match_score: float
    matched_skills: List[str]
    missing_skills: List[str]
    skill_gap_count: int
    match_quality: str


class MatchingResultsResponse(BaseModel):
    resume_id: int
    candidate_name: Optional[str]
    total_matches: int
    top_matches: List[JobMatchResponse]


class BatchScreeningRequest(BaseModel):
    resume_id: int
    job_ids: Optional[List[int]] = None
    min_score: float = 0.0


class CareerRecommendationsResponse(BaseModel):
    resume_id: int
    candidate_name: Optional[str]
    top_matches: List[Dict]
    career_paths: Dict
    skill_gaps: List[Dict]
    recommendations: str


@router.get("/find-jobs/{resume_id}", response_model=MatchingResultsResponse)
async def find_matching_jobs(
    resume_id: int,
    top_n: int = Query(default=10, ge=1, le=50, description="Number of top matches to return"),
    min_score: float = Query(default=0.0, ge=0.0, le=100.0, description="Minimum match score threshold"),
    db: Session = Depends(get_db)
):
    """
    Find top matching jobs for a resume using AI-powered semantic matching
    
    - **resume_id**: Resume ID to find matches for
    - **top_n**: Number of top matches to return (1-50)
    - **min_score**: Minimum match score threshold (0-100)
    
    Returns ranked list of matching jobs with scores and gap analysis
    """
    try:
        # Verify resume exists
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume:
            raise HTTPException(status_code=404, detail=f"Resume {resume_id} not found")
        
        logger.info(f"Finding matching jobs for resume {resume_id}")
        
        # Find matches
        matches = await smart_matching_service.find_matching_jobs(
            db=db,
            resume_id=resume_id,
            top_n=top_n,
            min_match_score=min_score
        )
        
        return {
            "resume_id": resume_id,
            "candidate_name": resume.candidate_name,
            "total_matches": len(matches),
            "top_matches": matches
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error finding matching jobs: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error finding matching jobs: {str(e)}"
        )


@router.post("/batch-screen", response_model=Dict)
async def batch_screen_resume(
    request: BatchScreeningRequest,
    db: Session = Depends(get_db)
):
    """
    Screen a resume against multiple jobs (or all active jobs)
    
    - **resume_id**: Resume ID to screen
    - **job_ids**: List of specific job IDs (optional, screens all if not provided)
    - **min_score**: Minimum score threshold
    
    Returns screening results ranked by score
    """
    try:
        # Verify resume exists
        resume = db.query(Resume).filter(Resume.id == request.resume_id).first()
        if not resume:
            raise HTTPException(status_code=404, detail=f"Resume {request.resume_id} not found")
        
        logger.info(f"Batch screening resume {request.resume_id}")
        
        # Perform batch screening
        results = await smart_matching_service.batch_screen_resume(
            db=db,
            resume_id=request.resume_id,
            job_ids=request.job_ids,
            min_score=request.min_score
        )
        
        return {
            "success": True,
            "resume_id": request.resume_id,
            "candidate_name": resume.candidate_name,
            "total_jobs_screened": len(results),
            "results": results
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in batch screening: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error in batch screening: {str(e)}"
        )


@router.get("/career-recommendations/{resume_id}", response_model=CareerRecommendationsResponse)
async def get_career_recommendations(
    resume_id: int,
    db: Session = Depends(get_db)
):
    """
    Get AI-powered career recommendations for a resume
    
    - **resume_id**: Resume ID
    
    Returns:
    - Top 3 matching jobs
    - Career paths categorized by readiness
    - Skill gap analysis with priority
    - Personalized recommendations
    """
    try:
        # Verify resume exists
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume:
            raise HTTPException(status_code=404, detail=f"Resume {resume_id} not found")
        
        logger.info(f"Generating career recommendations for resume {resume_id}")
        
        # Get recommendations
        recommendations = await smart_matching_service.get_career_recommendations(
            db=db,
            resume_id=resume_id
        )
        
        return {
            "resume_id": resume_id,
            "candidate_name": resume.candidate_name,
            **recommendations
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error generating career recommendations: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error generating career recommendations: {str(e)}"
        )


@router.get("/skill-analysis/{resume_id}")
async def analyze_skills(
    resume_id: int,
    db: Session = Depends(get_db)
):
    """
    Analyze resume skills against market demand
    
    - **resume_id**: Resume ID
    
    Returns skill demand analysis and suggestions
    """
    try:
        resume = db.query(Resume).filter(Resume.id == resume_id).first()
        if not resume:
            raise HTTPException(status_code=404, detail=f"Resume {resume_id} not found")
        
        # Get all matching jobs to analyze skill demand
        matches = await smart_matching_service.find_matching_jobs(
            db=db,
            resume_id=resume_id,
            top_n=50,  # Analyze more jobs for better insights
            min_match_score=0.0
        )
        
        # Analyze skills
        resume_skills = resume.skills or []
        
        # Count how many jobs match each skill
        skill_demand = {}
        for skill in resume_skills:
            skill_lower = skill.lower()
            demand_count = sum(
                1 for match in matches 
                if skill_lower in [s.lower() for s in match.get('matched_skills', [])]
            )
            skill_demand[skill] = {
                'matches': demand_count,
                'percentage': round((demand_count / len(matches) * 100) if matches else 0, 2)
            }
        
        # Sort by demand
        top_skills = sorted(
            skill_demand.items(),
            key=lambda x: x[1]['matches'],
            reverse=True
        )
        
        # Identify trending skills (frequently required but missing)
        all_missing = []
        for match in matches:
            all_missing.extend(match.get('missing_skills', []))
        
        missing_frequency = {}
        for skill in all_missing:
            missing_frequency[skill] = missing_frequency.get(skill, 0) + 1
        
        trending_skills = sorted(
            missing_frequency.items(),
            key=lambda x: x[1],
            reverse=True
        )[:10]
        
        return {
            "resume_id": resume_id,
            "candidate_name": resume.candidate_name,
            "total_skills": len(resume_skills),
            "jobs_analyzed": len(matches),
            "top_skills": [
                {
                    'skill': skill,
                    'matches': data['matches'],
                    'demand_percentage': data['percentage']
                }
                for skill, data in top_skills[:10]
            ],
            "trending_missing_skills": [
                {
                    'skill': skill,
                    'frequency': count,
                    'recommendation': 'High Priority' if count >= 10 else 'Medium Priority'
                }
                for skill, count in trending_skills
            ]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error analyzing skills: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Error analyzing skills: {str(e)}"
        )
