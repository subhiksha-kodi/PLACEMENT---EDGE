from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Optional
from ...db import models, database
from ...schemas import schemas
from ...core.dependencies import get_db

router = APIRouter(prefix="/offers", tags=["offers"])

@router.get("/placed", response_model=List[schemas.Offer])
def get_placed_students(
    company_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Offer)
    if company_id:
        # Need to join with JobDescription to filter by company
        query = query.join(models.JobDescription).filter(models.JobDescription.company_id == company_id)
    return query.all()

@router.get("/stats")
def get_placement_stats(db: Session = Depends(get_db)):
    # Basic stats for dashboard
    total_placed = db.query(models.Offer).count()
    dept_stats = [] # Can be implemented with group_by
    return {
        "total_placed": total_placed,
        "dept_stats": dept_stats
    }
