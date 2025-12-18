from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime


class ResumeBase(BaseModel):
    candidate_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    location: Optional[str] = None


class ResumeCreate(ResumeBase):
    file_name: str
    file_path: str
    file_type: str


class ResumeUpdate(ResumeBase):
    summary: Optional[str] = None


class ResumeParsed(BaseModel):
    candidate_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = []
    education: List[dict] = []
    experience: List[dict] = []
    certifications: List[str] = []
    total_experience_years: float = 0.0
    summary: Optional[str] = None


class ResumeResponse(ResumeBase):
    id: int
    file_name: str
    file_path: str
    file_type: str
    skills: Optional[List[str]] = []
    education: Optional[List[dict]] = []
    experience: Optional[List[dict]] = []
    certifications: Optional[List[str]] = []
    total_experience_years: Optional[float] = 0.0
    summary: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class ResumeList(BaseModel):
    total: int
    items: List[ResumeResponse]
