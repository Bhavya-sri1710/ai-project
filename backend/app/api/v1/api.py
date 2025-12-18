from fastapi import APIRouter
from app.api.v1.endpoints import resumes, jobs, screening, analytics, csv_import, smart_matching

api_router = APIRouter()

api_router.include_router(resumes.router, prefix="/resumes", tags=["resumes"])
api_router.include_router(jobs.router, prefix="/jobs", tags=["jobs"])
api_router.include_router(screening.router, prefix="/screening", tags=["screening"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])
api_router.include_router(csv_import.router, prefix="/csv", tags=["csv-import"])
api_router.include_router(smart_matching.router, prefix="/smart-matching", tags=["smart-matching"])
