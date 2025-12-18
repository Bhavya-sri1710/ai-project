from app.database.connection import engine
from app.db.models import Base, Job, Resume, ScreeningResult, User


def init_db():
    """Initialize database - create all tables"""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created successfully!")
    print(f"Tables created: {list(Base.metadata.tables.keys())}")


if __name__ == "__main__":
    init_db()
