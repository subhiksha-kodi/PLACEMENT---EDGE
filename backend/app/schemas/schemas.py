from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from ..db.models import UserRole, JobStatus, ApplicationStatus

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRole
    department: Optional[str] = None
    roll_number: Optional[str] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

class JobBase(BaseModel):
    role: str
    eligibility: Optional[str] = None
    ctc: Optional[str] = None
    description: Optional[str] = None
    departments: List[str]

class JobCreate(JobBase):
    company_name: str

class Job(JobBase):
    id: int
    company_id: int
    status: JobStatus
    is_published: bool
    created_at: datetime

    class Config:
        orm_mode = True

class ApplicationCreate(BaseModel):
    job_id: int
    has_proofs: bool = False

class ApplicationUpdate(BaseModel):
    status: ApplicationStatus
    rejection_reason: Optional[str] = None

class NotificationBase(BaseModel):
    message: str
    is_read: bool = False

class Notification(NotificationBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True

class Application(BaseModel):
    id: int
    student_id: int
    job_id: int
    status: ApplicationStatus
    rejection_reason: Optional[str] = None
    has_proofs: bool
    created_at: datetime
    
    class Config:
        orm_mode = True

class Round(BaseModel):
    id: int
    job_id: int
    round_number: int
    name: str
    student_identifiers: List[str]
    created_at: datetime
    
    class Config:
        orm_mode = True

class Offer(BaseModel):
    id: int
    student_id: int
    job_id: int
    package: str
    role: str
    created_at: datetime
    
    class Config:
        orm_mode = True
