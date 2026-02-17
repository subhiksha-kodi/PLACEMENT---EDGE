from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import uuid
from ...db import models, database
from ...schemas import schemas
from ...core.extraction import jd_extractor
from ...core.dependencies import get_db, get_admin_user

router = APIRouter(prefix="/rounds", tags=["rounds"])

@router.post("/upload", response_model=schemas.Round)
async def upload_round_list(
    job_id: int = Form(...),
    round_number: int = Form(...),
    round_name: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin: models.User = Depends(get_admin_user)
):
    job = db.query(models.JobDescription).filter(models.JobDescription.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    company = db.query(models.Company).filter(models.Company.id == job.company_id).first()
    
    # 1. Save file
    round_dir = f"storage/companies/{company.storage_folder_name}/rounds/round_{round_number}"
    os.makedirs(round_dir, exist_ok=True)
    
    file_ext = os.path.splitext(file.filename)[1]
    file_name = f"shortlist_{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(round_dir, file_name)
    
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
        
    # 2. Extract Roll Numbers
    extracted_text = ""
    if file_ext.lower() == ".pdf":
        extracted_text = jd_extractor.extract_text_from_pdf(content)
    elif file_ext.lower() == ".docx":
        extracted_text = jd_extractor.extract_text_from_docx(content)
    
    roll_numbers = jd_extractor.extract_roll_numbers(extracted_text)
    
    # 3. Create Round record
    db_round = models.Round(
        job_id=job_id,
        round_number=round_number,
        name=round_name,
        student_identifiers=roll_numbers,
        file_path=file_path
    )
    db.add(db_round)
    
    # 4. Notify Students
    students = db.query(models.User).filter(models.User.roll_number.in_(roll_numbers)).all()
    for student in students:
        notif = models.Notification(
            user_id=student.id,
            message=f"Congratulations! You have been shortlisted for {round_name} of {job.role} ({company.name})."
        )
        db.add(notif)
        
    # 5. Handle Final Round -> Offers
    if "final" in round_name.lower():
        for student in students:
            # Check if offer already exists
            existing_offer = db.query(models.Offer).filter(
                models.Offer.student_id == student.id,
                models.Offer.job_id == job_id
            ).first()
            if not existing_offer:
                offer = models.Offer(
                    student_id=student.id,
                    job_id=job_id,
                    package=job.ctc,
                    role=job.role
                )
                db.add(offer)
    
    db.commit()
    db.refresh(db_round)
    return db_round

@router.get("/{job_id}/results", response_model=List[schemas.Round])
def get_job_rounds(job_id: int, db: Session = Depends(get_db)):
    return db.query(models.Round).filter(models.Round.job_id == job_id).all()
