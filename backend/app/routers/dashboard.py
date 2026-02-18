from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date
from app.core.database import get_db
from app.models.employee import Employee
from app.models.attendance import Attendance
import logging

router = APIRouter(prefix="/dashboard", tags=["dashboard"])
logger = logging.getLogger(__name__)


@router.get("/summary")
def get_summary(db: Session = Depends(get_db)):
    total_employees = db.query(func.count(Employee.id)).scalar() or 0

    departments = (
        db.query(Employee.department, func.count(Employee.id).label("count"))
        .group_by(Employee.department)
        .all()
    )

    today = date.today()

    # Debug: log every stored record so we can see what's in the DB
    all_records = db.query(Attendance.attendance_date, Attendance.status).all()
    logger.warning(f"today = {today!r},  total records = {len(all_records)}")
    for r in all_records:
        logger.warning(
            f"  → attendance_date={r.attendance_date!r}  match={r.attendance_date == today}  status={r.status!r}"
        )

    today_present = (
        db.query(func.count(Attendance.id))
        .filter(
            Attendance.attendance_date == today,
            Attendance.status == "Present",
        )
        .scalar()
        or 0
    )
    today_absent = (
        db.query(func.count(Attendance.id))
        .filter(
            Attendance.attendance_date == today,
            Attendance.status == "Absent",
        )
        .scalar()
        or 0
    )

    logger.warning(f"today_present={today_present}  today_absent={today_absent}")

    today_marked = today_present + today_absent
    today_unmarked = max(0, total_employees - today_marked)

    return {
        "total_employees": total_employees,
        "departments": [{"name": d.department, "count": d.count} for d in departments],
        "today": today.isoformat(),
        "today_present": today_present,
        "today_absent": today_absent,
        "today_unmarked": today_unmarked,
    }
