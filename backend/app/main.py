from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.api.v1.api import api_router
from app.core.config import settings
from app.core.logging import setup_logging

# Import models to ensure they're registered before table creation
from app.db import models

# Setup logging
setup_logging()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Intelligent Resume Screening System with AI/ML",
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Set up CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create uploads directory if it doesn't exist
os.makedirs("uploads/resumes", exist_ok=True)
os.makedirs("uploads/temp", exist_ok=True)

# Mount static files
if os.path.exists("uploads"):
    app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    from app.database.connection import engine
    from app.db.models import Base
    
    print("🚀 Starting Resume Screening System...")
    print("📊 Creating database tables if they don't exist...")
    
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    print(f"✅ Database tables ready: {list(Base.metadata.tables.keys())}")
    print(f"✅ Application started successfully!")

# Include API router
app.add_api_route("/", lambda: {
    "message": "Resume Screening API", 
    "version": settings.VERSION,
    "status": "running",
    "docs": "/docs"
})
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "version": settings.VERSION,
        "service": settings.PROJECT_NAME
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
