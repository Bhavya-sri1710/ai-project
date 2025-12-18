from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey, JSON, Enum as SQLEnum, Boolean
from sqlalchemy.orm import relationship, declarative_base
from sqlalchemy.dialects.postgresql import JSONB, ARRAY
from datetime import datetime
import enum

from app.database.connection import engine

# Create Base using declarative_base (matches reference pattern)
Base = declarative_base()


class JobStatus(str, enum.Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    CLOSED = "closed"
    ARCHIVED = "archived"


class ScreeningStatus(str, enum.Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"


class Job(Base):
    __tablename__ = "jobs"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    company = Column(String(255))
    location = Column(String(255))
    employment_type = Column(String(50))  # full-time, part-time, contract
    
    # Requirements
    required_skills = Column(JSON)  # List of required skills
    preferred_skills = Column(JSON)  # List of preferred skills
    min_experience_years = Column(Float, default=0)
    max_experience_years = Column(Float)
    required_education = Column(String(100))
    
    # Additional fields for CSV import
    external_id = Column(String(100), unique=True, index=True)  # JobID from CSV
    experience_level = Column(String(50))  # Fresher, Entry-Level, Mid-Level, Senior
    min_experience = Column(Float, default=0)  # Minimum years
    max_experience = Column(Float)  # Maximum years
    responsibilities = Column(Text)  # Job responsibilities
    keywords = Column(String(500))  # Search keywords
    department = Column(String(100))  # Department/Category
    
    # Screening criteria weights
    skill_weight = Column(Float, default=0.4)
    experience_weight = Column(Float, default=0.3)
    education_weight = Column(Float, default=0.2)
    other_weight = Column(Float, default=0.1)
    
    # Status
    status = Column(SQLEnum(JobStatus), default=JobStatus.DRAFT)
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    created_by = Column(String(255))
    
    # Relationships
    screening_results = relationship("ScreeningResult", back_populates="job", cascade="all, delete-orphan")


class Resume(Base):
    __tablename__ = "resumes"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Candidate Information
    candidate_name = Column(String(255), index=True)
    email = Column(String(255), index=True)
    phone = Column(String(50))
    location = Column(String(255))
    
    # File Information
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_type = Column(String(20))
    
    # Parsed Content
    raw_text = Column(Text)
    
    # Extracted Information
    skills = Column(JSON)  # List of extracted skills
    education = Column(JSON)  # List of education entries
    experience = Column(JSON)  # List of work experience
    certifications = Column(JSON)  # List of certifications
    total_experience_years = Column(Float)
    
    # Summary
    summary = Column(Text)
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    uploaded_by = Column(String(255))
    
    # Relationships
    screening_results = relationship("ScreeningResult", back_populates="resume", cascade="all, delete-orphan")


class ScreeningResult(Base):
    __tablename__ = "screening_results"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Foreign Keys
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False, index=True)
    
    # Overall Score
    overall_score = Column(Float, nullable=False, index=True)  # 0-100
    
    # Component Scores
    skill_match_score = Column(Float)  # 0-100
    experience_score = Column(Float)  # 0-100
    education_score = Column(Float)  # 0-100
    other_score = Column(Float)  # 0-100
    
    # Detailed Analysis
    matched_skills = Column(JSON)  # Skills that match
    missing_skills = Column(JSON)  # Skills that are missing
    skill_analysis = Column(Text)  # AI-generated skill analysis
    
    experience_analysis = Column(Text)  # AI-generated experience analysis
    education_analysis = Column(Text)  # AI-generated education analysis
    
    # AI Summary
    ai_summary = Column(Text)  # Overall AI-generated summary
    recommendation = Column(String(50))  # highly_recommended, recommended, consider, not_recommended
    
    # Strengths and Weaknesses
    strengths = Column(JSON)  # List of candidate strengths
    weaknesses = Column(JSON)  # List of areas for improvement
    
    # Status
    status = Column(SQLEnum(ScreeningStatus), default=ScreeningStatus.PENDING)
    
    # Metadata
    screened_at = Column(DateTime, default=datetime.utcnow)
    screened_by = Column(String(255))
    
    # Relationships
    job = relationship("Job", back_populates="screening_results")
    resume = relationship("Resume", back_populates="screening_results")


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255))
    username = Column(String(255), unique=True)
    role = Column(String(50), default="recruiter")  # admin, recruiter, viewer
    is_active = Column(Boolean, default=True)
    activity_type = Column(String(255))
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


# Auto-create all tables in the database (matches reference pattern)
Base.metadata.create_all(bind=engine)
