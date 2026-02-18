from pydantic import BaseModel, field_validator
from datetime import date, datetime
from typing import Optional
from enum import Enum


class AttendanceStatus(str, Enum):
    present = "Present"
    absent = "Absent"


class AttendanceCreate(BaseModel):
    employee_id: str
    attendance_date: date
    status: AttendanceStatus

    @field_validator("attendance_date")
    @classmethod
    def validate_date(cls, v: date) -> date:
        from datetime import date as date_type
        if v > date_type.today():
            raise ValueError("Cannot mark attendance for future dates")
        return v


class AttendanceUpdate(BaseModel):
    status: AttendanceStatus


class AttendanceOut(BaseModel):
    id: int
    employee_id: str
    attendance_date: date
    status: str
    created_at: datetime
    employee_name: Optional[str] = None

    model_config = {"from_attributes": True}
