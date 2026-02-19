from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from typing import List
from app.core.database import get_db
from app.models.employee import Employee
from app.models.attendance import Attendance
from app.schemas.employee import EmployeeCreate, EmployeeOut, EmployeeWithStats

router = APIRouter(prefix="/employees", tags=["employees"])


@router.post("/", response_model=EmployeeOut, status_code=status.HTTP_201_CREATED)
def create_employee(payload: EmployeeCreate, db: Session = Depends(get_db)):
    # Check duplicate ID
    if db.query(Employee).filter(Employee.id == payload.id).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Employee with ID '{payload.id}' already exists",
        )
    # Check duplicate email
    if db.query(Employee).filter(Employee.email == payload.email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Employee with email '{payload.email}' already exists",
        )
    emp = Employee(**payload.model_dump())
    db.add(emp)
    db.commit()
    db.refresh(emp)
    return emp


def _get_stats(db, employee_id):
    row = (
        db.query(
            func.count(Attendance.id).label("total"),
            func.sum(case((Attendance.status == "Present", 1), else_=0)).label(
                "present"
            ),
        )
        .filter(Attendance.employee_id == employee_id)
        .first()
    )
    total = row.total or 0
    present = int(row.present or 0)
    return total, present


@router.get("/", response_model=List[EmployeeWithStats])
def list_employees(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=500, description="Max records to return"),
    db: Session = Depends(get_db),
):
    employees = (
        db.query(Employee)
        .order_by(Employee.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    result = []
    for emp in employees:
        total, present = _get_stats(db, emp.id)
        result.append(
            EmployeeWithStats(
                id=emp.id,
                full_name=emp.full_name,
                email=emp.email,
                department=emp.department,
                created_at=emp.created_at,
                total_present=present,
                total_absent=total - present,
                total_days=total,
            )
        )
    return result


@router.get("/{employee_id}", response_model=EmployeeWithStats)
def get_employee(employee_id: str, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter(Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    total, present = _get_stats(db, emp.id)
    return EmployeeWithStats(
        id=emp.id,
        full_name=emp.full_name,
        email=emp.email,
        department=emp.department,
        created_at=emp.created_at,
        total_present=present,
        total_absent=total - present,
        total_days=total,
    )


@router.delete("/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(employee_id: str, db: Session = Depends(get_db)):
    emp = db.query(Employee).filter(Employee.id == employee_id).first()
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    db.delete(emp)
    db.commit()
