from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, JSON, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from .database import Base

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    STUDENT = "student"

class JobStatus(str, enum.Enum):
    ONGOING = "ongoing"
    COMPLETED = "completed"
    HIRING_CLOSED = "hiring_closed"

class ApplicationStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    roll_number = Column(String, unique=True, index=True, nullable=True) # Only for students
    department = Column(String, nullable=True)
    role = Column(Enum(UserRole), default=UserRole.STUDENT)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    applications = relationship("Application", back_populates="student")
    notifications = relationship("Notification", back_populates="user")
    offers = relationship("Offer", back_populates="student")

class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    storage_folder_name = Column(String, unique=True, nullable=False)
    metadata_json = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    jobs = relationship("JobDescription", back_populates="company")

class JobDescription(Base):
    __tablename__ = "job_descriptions"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"))
    role = Column(String, nullable=False)
    eligibility = Column(String)
    ctc = Column(String)
    description = Column(String)
    file_path = Column(String)
    status = Column(Enum(JobStatus), default=JobStatus.ONGOING)
    departments = Column(JSON) # List of selected departments
    extracted_data = Column(JSON) # JSON results from parsing
    is_published = Column(Boolean, default=False)
    published_to_specific = Column(Boolean, default=False)
    specific_roll_numbers = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    company = relationship("Company", back_populates="jobs")
    applications = relationship("Application", back_populates="job")
    rounds = relationship("Round", back_populates="job")

class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"))
    job_id = Column(Integer, ForeignKey("job_descriptions.id"))
    status = Column(Enum(ApplicationStatus), default=ApplicationStatus.PENDING)
    rejection_reason = Column(String, nullable=True)
    has_proofs = Column(Boolean, default=False)
    proofs_metadata = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("User", back_populates="applications")
    job = relationship("JobDescription", back_populates="applications")

class Round(Base):
    __tablename__ = "rounds"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("job_descriptions.id"))
    round_number = Column(Integer, nullable=False)
    name = Column(String, nullable=False) # e.g., "Round 1", "Final Round"
    student_identifiers = Column(JSON) # Extracted roll numbers/IDs
    file_path = Column(String) # Path to the shortlisting document
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    job = relationship("JobDescription", back_populates="rounds")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    message = Column(String, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="notifications")

class Offer(Base):
    __tablename__ = "offers"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"))
    job_id = Column(Integer, ForeignKey("job_descriptions.id"))
    package = Column(String)
    role = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("User", back_populates="offers")
