from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Dict, List

from app.db.session import get_db
from app.db.models import Job, Resume, ScreeningResult
from app.schemas.screening import ScreeningStats
from app.core.logging import get_logger

logger = get_logger(__name__)
router = APIRouter()


@router.get("/overview")
def get_dashboard_overview(db: Session = Depends(get_db)) -> Dict:
    """
    Get overall dashboard statistics
    
    Returns counts and metrics across all jobs and resumes
    """
    total_jobs = db.query(Job).count()
    active_jobs = db.query(Job).filter(Job.status == "active").count()
    total_resumes = db.query(Resume).count()
    total_screenings = db.query(ScreeningResult).count()
    
    # Average scores
    avg_overall = db.query(func.avg(ScreeningResult.overall_score)).scalar() or 0
    avg_skill = db.query(func.avg(ScreeningResult.skill_match_score)).scalar() or 0
    avg_experience = db.query(func.avg(ScreeningResult.experience_score)).scalar() or 0
    avg_education = db.query(func.avg(ScreeningResult.education_score)).scalar() or 0
    
    # Recommendation distribution
    recommendations = db.query(
        ScreeningResult.recommendation,
        func.count(ScreeningResult.id)
    ).group_by(ScreeningResult.recommendation).all()
    
    recommendation_dist = {rec: count for rec, count in recommendations}
    
    # Recent screenings
    recent_screenings = db.query(ScreeningResult).order_by(
        ScreeningResult.screened_at.desc()
    ).limit(5).all()
    
    return {
        "summary": {
            "total_jobs": total_jobs,
            "active_jobs": active_jobs,
            "total_resumes": total_resumes,
            "total_screenings": total_screenings
        },
        "average_scores": {
            "overall": round(avg_overall, 2),
            "skill_match": round(avg_skill, 2),
            "experience": round(avg_experience, 2),
            "education": round(avg_education, 2)
        },
        "recommendations": {
            "highly_recommended": recommendation_dist.get("highly_recommended", 0),
            "recommended": recommendation_dist.get("recommended", 0),
            "consider": recommendation_dist.get("consider", 0),
            "not_recommended": recommendation_dist.get("not_recommended", 0)
        },
        "recent_activity": [
            {
                "id": sr.id,
                "job_id": sr.job_id,
                "resume_id": sr.resume_id,
                "score": sr.overall_score,
                "recommendation": sr.recommendation,
                "screened_at": sr.screened_at
            }
            for sr in recent_screenings
        ]
    }


@router.get("/job/{job_id}", response_model=ScreeningStats)
def get_job_analytics(
    job_id: int,
    db: Session = Depends(get_db)
):
    """
    Get detailed analytics for a specific job
    
    - **job_id**: ID of the job posting
    """
    # Verify job exists
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Get all screening results for this job
    results = db.query(ScreeningResult).filter(ScreeningResult.job_id == job_id).all()
    
    if not results:
        return {
            "total_screened": 0,
            "highly_recommended": 0,
            "recommended": 0,
            "consider": 0,
            "not_recommended": 0,
            "average_score": 0,
            "top_candidates": []
        }
    
    # Count recommendations
    highly_recommended = sum(1 for r in results if r.recommendation == "highly_recommended")
    recommended = sum(1 for r in results if r.recommendation == "recommended")
    consider = sum(1 for r in results if r.recommendation == "consider")
    not_recommended = sum(1 for r in results if r.recommendation == "not_recommended")
    
    # Calculate average score
    average_score = sum(r.overall_score for r in results) / len(results)
    
    # Get top 10 candidates
    top_results = sorted(results, key=lambda x: x.overall_score, reverse=True)[:10]
    
    from app.schemas.screening import ScreeningResultResponse
    top_candidates = []
    for result in top_results:
        response_data = ScreeningResultResponse.model_validate(result)
        response_data.job_title = result.job.title if result.job else None
        response_data.candidate_name = result.resume.candidate_name if result.resume else None
        top_candidates.append(response_data)
    
    return {
        "total_screened": len(results),
        "highly_recommended": highly_recommended,
        "recommended": recommended,
        "consider": consider,
        "not_recommended": not_recommended,
        "average_score": round(average_score, 2),
        "top_candidates": top_candidates
    }


@router.get("/skills/distribution")
def get_skills_distribution(
    job_id: int = None,
    db: Session = Depends(get_db)
) -> Dict:
    """
    Get distribution of skills across resumes
    
    - **job_id**: Optional - filter by job ID to see skills distribution for that job's candidates
    """
    if job_id:
        # Get resumes that have been screened for this job
        screening_results = db.query(ScreeningResult).filter(
            ScreeningResult.job_id == job_id
        ).all()
        resume_ids = [sr.resume_id for sr in screening_results]
        resumes = db.query(Resume).filter(Resume.id.in_(resume_ids)).all()
    else:
        resumes = db.query(Resume).all()
    
    # Count skill occurrences
    skill_counts = {}
    for resume in resumes:
        if resume.skills:
            for skill in resume.skills:
                skill_lower = skill.lower()
                skill_counts[skill_lower] = skill_counts.get(skill_lower, 0) + 1
    
    # Sort by count and get top 20
    top_skills = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:20]
    
    return {
        "total_resumes": len(resumes),
        "unique_skills": len(skill_counts),
        "top_skills": [
            {"skill": skill, "count": count}
            for skill, count in top_skills
        ]
    }


@router.get("/trends")
def get_hiring_trends(db: Session = Depends(get_db)) -> Dict:
    """
    Get hiring trends and metrics over time
    """
    # Get screenings by month (last 6 months)
    from sqlalchemy import extract
    from datetime import datetime, timedelta
    
    six_months_ago = datetime.now() - timedelta(days=180)
    
    recent_screenings = db.query(ScreeningResult).filter(
        ScreeningResult.screened_at >= six_months_ago
    ).all()
    
    # Group by month
    monthly_data = {}
    for screening in recent_screenings:
        month_key = screening.screened_at.strftime("%Y-%m")
        if month_key not in monthly_data:
            monthly_data[month_key] = {
                "count": 0,
                "avg_score": 0,
                "scores": []
            }
        monthly_data[month_key]["count"] += 1
        monthly_data[month_key]["scores"].append(screening.overall_score)
    
    # Calculate averages
    for month, data in monthly_data.items():
        if data["scores"]:
            data["avg_score"] = round(sum(data["scores"]) / len(data["scores"]), 2)
        del data["scores"]
    
    # Sort by month
    sorted_months = sorted(monthly_data.items())
    
    return {
        "monthly_screenings": [
            {"month": month, **data}
            for month, data in sorted_months
        ],
        "total_in_period": len(recent_screenings)
    }
