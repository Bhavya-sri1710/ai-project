from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Phishing URL Detection System"
    API_V1_STR: str = "/api/v1"
    BACKEND_CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]
    
    # Database configuration from your .env file
    POSTGRES_USER: str
    POSTGRES_PASSWORD: str
    POSTGRES_SERVER: str
    POSTGRES_PORT: str # Added this line to fix the error
    POSTGRES_DB: str
    
    # New: Add the API_KEY field
    API_KEY: str

    # The full database connection string is built from the individual variables
    DATABASE_URL: str

    class Config:
        env_file = ".env"

settings = Settings()