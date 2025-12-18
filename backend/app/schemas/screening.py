from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class RecommendationType(str, Enum):
    HIGHLY_RECOMMENDED = "highly_recommended"
    RECOMMENDED = "recommended"
    CONSIDER = "consider"
    NOT_RECOMMENDED = "not_recommended"


class ScreeningStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"


class ScreeningRequest(BaseModel):
    job_id: int
    resume_id: int


class BatchScreeningRequest(BaseModel):
    job_id: int
    resume_ids: List[int]


class ScreeningResultBase(BaseModel):
    overall_score: float = Field(..., ge=0, le=100)
    skill_match_score: float = Field(..., ge=0, le=100)
    experience_score: float = Field(..., ge=0, le=100)
    education_score: float = Field(..., ge=0, le=100)
    other_score: float = Field(..., ge=0, le=100)
    
    matched_skills: List[str] = []
    missing_skills: List[str] = []
    skill_analysis: Optional[str] = None
    experience_analysis: Optional[str] = None
    education_analysis: Optional[str] = None
    ai_summary: Optional[str] = None
    recommendation: Optional[str] = None
    strengths: List[str] = []
    weaknesses: List[str] = []


class ScreeningResultCreate(ScreeningResultBase):
    job_id: int
    resume_id: int
    status: ScreeningStatus = ScreeningStatus.COMPLETED


class ScreeningResultResponse(ScreeningResultBase):
    id: int
    job_id: int
    resume_id: int
    status: str
    screened_at: datetime
    screened_by: Optional[str] = None
    
    # Include related data
    job_title: Optional[str] = None
    candidate_name: Optional[str] = None
    
    class Config:
        from_attributes = True


class ScreeningResultList(BaseModel):
    total: int
    items: List[ScreeningResultResponse]


class ScreeningStats(BaseModel):
    total_screened: int
    highly_recommended: int
    recommended: int
    consider: int
    not_recommended: int
    average_score: float
    top_candidates: List[ScreeningResultResponse]
