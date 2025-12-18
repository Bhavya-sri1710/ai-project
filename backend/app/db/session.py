# This file is now deprecated - use app.database.connection instead
# Kept for backwards compatibility

from app.database.connection import engine, SessionLocal, get_db

__all__ = ['engine', 'SessionLocal', 'get_db']
