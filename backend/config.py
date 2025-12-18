"""
Configuration settings for the Alt-Text Generator API
"""
from pydantic_settings import BaseSettings
from pathlib import Path
import os


class Settings(BaseSettings):
    """Application settings"""
    
    # API Keys
    GEMINI_API_KEY: str = ""
    
    # Paths
    BASE_DIR: Path = Path(__file__).parent.parent
    # You can change this to your OneDrive path:
    # IMAGES_DIR: Path = Path("C:/Users/YourName/OneDrive/At Home Residents")
    # Or set IMAGES_DIR in .env file
    IMAGES_DIR: Path = Path(os.getenv("IMAGES_DIR", r"D:\At Home Residents\At Home Residents"))
    
    # Hub Configuration
    HUB_API_URL: str = "https://cms.g5marketingcloud.com/api"
    HUB_WEBSITE_URL: str = "https://cms.g5marketingcloud.com/clients/g5-c-5jqt5m1l7-g5-wis-team-cms/websites/g5-clw-stg-1lqy0sx0m0-holly-s-test/pages/home"
    
    # Server Configuration
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    DEBUG: bool = True
    
    # CORS
    CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:3001"]
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True


settings = Settings()
