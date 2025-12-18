from fastapi import APIRouter, Depends, HTTPException, Header, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel, root_validator
from ...database.database import SessionLocal, engine, Base
from ...models.models import ScanResult
from ...models.feature_extractor import get_lexical_features
from ...models.prediction_model import PhishingDetector
from ...crud import detection as crud_detection
from ...schemas import detection as detection_schema
from ...core.config import settings
from datetime import date
from typing import Optional
from validators import url as validate_url

Base.metadata.create_all(bind=engine)

router = APIRouter()
detector = PhishingDetector()

class URLInput(BaseModel):
    url: str | None = None
    link: str | None = None

    @root_validator(pre=True)
    def check_url_or_link(cls, values):
        if not (values.get('url') or values.get('link')):
            raise ValueError('Either "url" or "link" must be provided')
        return values

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def verify_api_key(api_key: str = Header(...)):
    if api_key != settings.API_KEY:
        raise HTTPException(status_code=403, detail="Invalid API Key")
    return api_key

@router.post("/scan/url", response_model=detection_schema.ScanResultResponse, dependencies=[Depends(verify_api_key)])
def scan_url(item: URLInput, db: Session = Depends(get_db)):
    url_to_scan = item.url or item.link
    
    if not validate_url(url_to_scan):
        raise HTTPException(status_code=400, detail="Malformed or invalid URL")

    features = get_lexical_features(url_to_scan)
    prediction_result = detector.predict(features)

    result_data = detection_schema.ScanResultCreate(
        url=url_to_scan,
        is_phishing=prediction_result['is_phishing'],
        threat_level=prediction_result['threat_level'],
        confidence=prediction_result['confidence']
    )
    
    db_result = crud_detection.create_scan_result(db, result=result_data)
    
    return db_result

@router.get("/scan/history", response_model=list[detection_schema.ScanResultResponse], dependencies=[Depends(verify_api_key)])
def get_scan_history(
    db: Session = Depends(get_db),
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None)
):
    return crud_detection.get_scan_history(db, start_date=start_date, end_date=end_date)