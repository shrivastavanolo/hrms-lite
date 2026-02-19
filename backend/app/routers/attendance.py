from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from datetime import date as date_type
from app.core.database import get_db
from app.models.attendance import Attendance
from app.models.employee import Employee
from app.schemas.attendance import AttendanceCreate, AttendanceOut, AttendanceUpdate

router = APIRouter(prefix="/attendance", tags=["attendance"])


@router.post("/", response_model=AttendanceOut, status_code=status.HTTP_201_CREATED)
def mark_attendance(payload: AttendanceCreate, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter(Employee.id == payload.employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")

    existing = (
        db.query(Attendance)
        .filter(
            Attendance.employee_id == payload.employee_id,
            Attendance.attendance_date == payload.attendance_date,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Attendance for {emp.full_name} on {payload.attendance_date} already recorded",
        )

    record = Attendance(
        employee_id=payload.employee_id,
        attendance_date=payload.attendance_date,
        status=payload.status.value,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    out = AttendanceOut.model_validate(record)
    out.employee_name = emp.full_name
    return out


@router.get("/", response_model=List[AttendanceOut])
def list_attendance(
    employee_id: Optional[str] = Query(None),
    date_from: Optional[date_type] = Query(None),
    date_to: Optional[date_type] = Query(None),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=500, description="Max records to return"),
    db: Session = Depends(get_db),
):
    q = db.query(Attendance).options(joinedload(Attendance.employee))
    if employee_id:
        q = q.filter(Attendance.employee_id == employee_id)
    if date_from:
        q = q.filter(Attendance.attendance_date >= date_from)
    if date_to:
        q = q.filter(Attendance.attendance_date <= date_to)

    records = (
        q.order_by(Attendance.attendance_date.desc()).offset(skip).limit(limit).all()
    )

    result = []
    for r in records:
        out = AttendanceOut.model_validate(r)
        out.employee_name = r.employee.full_name if r.employee else None
        result.append(out)
    return result


@router.put("/{attendance_id}", response_model=AttendanceOut)
def update_attendance(
    attendance_id: int, payload: AttendanceUpdate, db: Session = Depends(get_db)
):
    record = (
        db.query(Attendance)
        .options(joinedload(Attendance.employee))
        .filter(Attendance.id == attendance_id)
        .first()
    )
    if not record:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    record.status = payload.status.value
    db.commit()
    db.refresh(record)
    out = AttendanceOut.model_validate(record)
    out.employee_name = record.employee.full_name if record.employee else None
    return out


@router.delete("/{attendance_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_attendance(attendance_id: int, db: Session = Depends(get_db)):
    record = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    db.delete(record)
    db.commit()
