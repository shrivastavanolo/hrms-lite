from pydantic import BaseModel, EmailStr, field_validator, Field
from datetime import datetime
import re


class EmployeeCreate(BaseModel):
    id: str = Field(min_length=1, max_length=20)
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr = Field(max_length=255)
    department: str = Field(min_length=1, max_length=50)

    @field_validator("id")
    @classmethod
    def validate_id(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Employee ID cannot be empty")
        if not re.match(r"^[a-zA-Z0-9_-]+$", v):
            raise ValueError(
                "Employee ID can only contain letters, numbers, hyphens and underscores"
            )
        return v

    @field_validator("full_name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2:
            raise ValueError("Full name must be at least 2 characters")
        return v

    @field_validator("department")
    @classmethod
    def validate_department(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Department cannot be empty")
        return v


class EmployeeOut(BaseModel):
    id: str
    full_name: str
    email: str
    department: str
    created_at: datetime

    model_config = {"from_attributes": True}


class EmployeeWithStats(EmployeeOut):
    total_present: int = 0
    total_absent: int = 0
    total_days: int = 0
