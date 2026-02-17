from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import uuid
from ...db import models, database
from ...schemas import schemas
from ...core.dependencies import get_current_user, get_db

router = APIRouter(prefix="/applications", tags=["applications"])

@router.post("/submit", response_model=schemas.Application)
async def submit_application(
    job_id: int = Form(...),
    has_proofs: bool = Form(False),
    proofs: List[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Check if already applied
    existing = db.query(models.Application).filter(
        models.Application.student_id == current_user.id,
        models.Application.job_id == job_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already applied for this job")

    # Handle Proofs if any
    proofs_metadata = []
    if has_proofs and proofs:
        job = db.query(models.JobDescription).filter(models.JobDescription.id == job_id).first()
        company = db.query(models.Company).filter(models.Company.id == job.company_id).first()
        upload_dir = f"storage/companies/{company.storage_folder_name}/proofs/{current_user.roll_number}"
        os.makedirs(upload_dir, exist_ok=True)
        
        for proof in proofs:
            file_ext = os.path.splitext(proof.filename)[1]
            file_name = f"proof_{uuid.uuid4()}{file_ext}"
            file_path = os.path.join(upload_dir, file_name)
            content = await proof.read()
            with open(file_path, "wb") as f:
                f.write(content)
            proofs_metadata.append({"filename": proof.filename, "path": file_path})

    db_application = models.Application(
        student_id=current_user.id,
        job_id=job_id,
        has_proofs=has_proofs,
        proofs_metadata={"files": proofs_metadata} if proofs_metadata else None
    )
    db.add(db_application)
    
    # Create notification for student
    notif = models.Notification(
        user_id=current_user.id,
        message=f"Your application for {job_id} has been submitted successfully."
    )
    db.add(notif)
    
    db.commit()
    db.refresh(db_application)
    return db_application

@router.post("/{app_id}/review")
def review_application(
    app_id: int,
    status: models.ApplicationStatus,
    reason: Optional[str] = None,
    db: Session = Depends(database.get_db)
):
    application = db.query(models.Application).filter(models.Application.id == app_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    application.status = status
    if status == models.ApplicationStatus.REJECTED:
        if not reason:
            raise HTTPException(status_code=400, detail="Reason required for rejection")
        application.rejection_reason = reason
    
    # Notify student
    job = db.query(models.JobDescription).filter(models.JobDescription.id == application.job_id).first()
    status_msg = "approved" if status == models.ApplicationStatus.APPROVED else f"rejected. Reason: {reason}"
    notif = models.Notification(
        user_id=application.student_id,
        message=f"Your application for {job.role} has been {status_msg}."
    )
    db.add(notif)
    
    db.commit()
    return {"message": f"Application {status}"}

@router.get("/my", response_model=List[schemas.Application])
def get_my_applications(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return db.query(models.Application).filter(models.Application.student_id == current_user.id).all()

@router.get("/pending", response_model=List[schemas.Application])
def get_pending_applications(db: Session = Depends(get_db)):
    return db.query(models.Application).filter(models.Application.status == models.ApplicationStatus.PENDING).all()
