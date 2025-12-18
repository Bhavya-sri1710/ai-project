from typing import Generator
from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db


def get_current_user():
    """Get current authenticated user (placeholder for now)"""
    # TODO: Implement JWT authentication
    return "system"
