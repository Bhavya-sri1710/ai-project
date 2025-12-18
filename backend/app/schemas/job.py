from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class JobStatus(str, Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    CLOSED = "closed"
    ARCHIVED = "archived"


class EmploymentType(str, Enum):
    FULL_TIME = "full-time"
    PART_TIME = "part-time"
    CONTRACT = "contract"
    INTERNSHIP = "internship"


class JobBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: str = Field(..., min_length=10)
    company: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = "full-time"
    
    required_skills: List[str] = []
    preferred_skills: List[str] = []
    min_experience_years: float = 0.0
    max_experience_years: Optional[float] = None
    required_education: Optional[str] = None
    
    # Weights for scoring (should sum to 1.0)
    skill_weight: float = Field(default=0.4, ge=0, le=1)
    experience_weight: float = Field(default=0.3, ge=0, le=1)
    education_weight: float = Field(default=0.2, ge=0, le=1)
    other_weight: float = Field(default=0.1, ge=0, le=1)


class JobCreate(JobBase):
    status: JobStatus = JobStatus.DRAFT


class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = None
    required_skills: Optional[List[str]] = None
    preferred_skills: Optional[List[str]] = None
    min_experience_years: Optional[float] = None
    max_experience_years: Optional[float] = None
    required_education: Optional[str] = None
    skill_weight: Optional[float] = None
    experience_weight: Optional[float] = None
    education_weight: Optional[float] = None
    other_weight: Optional[float] = None
    status: Optional[JobStatus] = None


class JobResponse(JobBase):
    id: int
    status: str
    created_at: datetime
    updated_at: datetime
    created_by: Optional[str] = None
    
    class Config:
        from_attributes = True


class JobList(BaseModel):
    total: int
    items: List[JobResponse]
