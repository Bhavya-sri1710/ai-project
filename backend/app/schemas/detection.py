from pydantic import BaseModel
from datetime import datetime

class ScanResultBase(BaseModel):
    url: str
    is_phishing: bool
    threat_level: str
    confidence: float

class ScanResultCreate(ScanResultBase):
    pass

class ScanResultResponse(ScanResultBase):
    id: int
    timestamp: datetime

    class Config:
        orm_mode = True