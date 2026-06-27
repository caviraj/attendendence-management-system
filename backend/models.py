from pydantic import BaseModel
from typing import Optional

class EmployeeCreate(BaseModel):
    name: str
    role: str
    shift: str
    phone: str
    bank_account: str
    hourly_rate: Optional[float] = None
    monthly_salary: Optional[float] = None

class AttendanceMark(BaseModel):
    employee_id: int
    shift: str
    check_in: Optional[str] = None
    check_out: Optional[str] = None

class LeaveApply(BaseModel):
    employee_id: int
    leave_type: str
    from_date: str
    to_date: str
    reason: str

class BulkAttendanceItem(BaseModel):
    employee_id: int
    date: str
    shift: str
    hours_worked: float
    card_photo_url: Optional[str] = None
    ocr_raw_text: Optional[str] = None

