from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import shutil
import uuid
from ...db import models, database
from ...schemas import schemas
from ...core.extraction import jd_extractor
from ...api.endpoints.auth import router as auth_router # For dependency testing later

router = APIRouter(prefix="/jobs", tags=["jobs"])

STORAGE_PATH = "storage/companies"

@router.post("/upload", response_model=schemas.Job)
async def upload_jd(
    company_name: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(database.get_db)
):
    # 1. Create company folder if not exists
    company_slug = company_name.lower().replace(" ", "_")
    company_dir = os.path.join(STORAGE_PATH, company_slug)
    os.makedirs(company_dir, exist_ok=True)
    
    # 2. Save file
    file_ext = os.path.splitext(file.filename)[1]
    file_name = f"JD_{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(company_dir, file_name)
    
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
    
    # 3. Extract metadata
    extracted_text = ""
    if file_ext.lower() == ".pdf":
        extracted_text = jd_extractor.extract_text_from_pdf(content)
    elif file_ext.lower() in [".png", ".jpg", ".jpeg"]:
        extracted_text = jd_extractor.extract_text_from_image(content)
    elif file_ext.lower() == ".docx":
        extracted_text = jd_extractor.extract_text_from_docx(content)
    
    metadata = jd_extractor.parse_jd_metadata(extracted_text)
    
    # 4. Update Database
    db_company = db.query(models.Company).filter(models.Company.name == company_name).first()
    if not db_company:
        db_company = models.Company(name=company_name, storage_folder_name=company_slug)
        db.add(db_company)
        db.commit()
        db.refresh(db_company)
    
    db_jd = models.JobDescription(
        company_id=db_company.id,
        role=metadata.get("role") or "Unknown Role",
        eligibility=metadata.get("eligibility"),
        ctc=metadata.get("ctc"),
        description=extracted_text[:1000], # Store snippet
        file_path=file_path,
        extracted_data=metadata,
        departments=[] # Initially empty
    )
    db.add(db_jd)
    db.commit()
    db.refresh(db_jd)
    
    return db_jd

@router.post("/{job_id}/publish")
def publish_job(
    job_id: int,
    departments: List[str] = Form(None),
    roll_numbers: str = Form(None), # Comma separated
    db: Session = Depends(database.get_db)
):
    job = db.query(models.JobDescription).filter(models.JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job.is_published = True
    if departments:
        job.departments = departments
    if roll_numbers:
        job.published_to_specific = True
        job.specific_roll_numbers = [r.strip() for r in roll_numbers.split(",")]
    
    db.commit()
    return {"message": "Job published successfully"}

@router.get("/", response_model=List[schemas.Job])
def get_jobs(db: Session = Depends(database.get_db)):
    return db.query(models.JobDescription).filter(models.JobDescription.is_published == True).all()

@router.get("/all") # Get all including unpublished
def get_all_jobs(db: Session = Depends(database.get_db)):
    return db.query(models.JobDescription).all()

router_c = APIRouter(prefix="/companies", tags=["companies"])

@router_c.get("/")
def get_companies(db: Session = Depends(database.get_db)):
    return db.query(models.Company).all()
