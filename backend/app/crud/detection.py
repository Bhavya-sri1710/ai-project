from sqlalchemy.orm import Session
from sqlalchemy import desc
from sqlalchemy import func
from ..models.models import ScanResult
from ..schemas.detection import ScanResultCreate
from datetime import date, datetime, time

# Removed the incorrect import of PhishingDetector
# from ...models import PhishingDetector 

def create_scan_result(db: Session, result: ScanResultCreate):
    db_result = ScanResult(**result.dict())
    db.add(db_result)
    db.commit()
    db.refresh(db_result)
    return db_result

def get_scan_history(db: Session, start_date: date = None, end_date: date = None):
    query = db.query(ScanResult)
    if start_date:
        query = query.filter(ScanResult.timestamp >= datetime.combine(start_date, time.min))
    if end_date:
        query = query.filter(ScanResult.timestamp <= datetime.combine(end_date, time.max))

    return query.order_by(desc(ScanResult.timestamp)).all()