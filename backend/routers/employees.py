from fastapi import APIRouter, HTTPException, Depends
from typing import List
from ..database import supabase
from ..models import EmployeeCreate
from ..auth_utils import require_role

router = APIRouter(prefix="/employees", tags=["Employees"])

@router.get("/")
def get_all_employees(current_user: dict = Depends(require_role(["MD", "Admin"]))):
    """Admin and MD can view all employees"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not connected")
    
    res = supabase.table("employees").select("*").execute()
    return res.data

@router.post("/")
def add_employee(employee: EmployeeCreate, current_user: dict = Depends(require_role(["MD", "Admin"]))):
    """Admin and MD can add employees"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not connected")
        
    res = supabase.table("employees").insert(employee.dict()).execute()
    return res.data[0]

@router.get("/{employee_id}")
def get_employee(employee_id: int, current_user: dict = Depends(require_role(["MD", "Admin", "Supervisor", "Ideal Fitter", "OE Sider"]))):
    """Get single employee profile. Users can only view their own, except MD/Admin/Supervisor depending on RBAC."""
    
    # Simple RBAC enforcement
    if current_user["role"] not in ["MD", "Admin"]:
        # If not MD/Admin, they can only view their own profile
        if current_user.get("employee_id") != employee_id:
            raise HTTPException(status_code=403, detail="Not authorized to view this profile")
            
    res = supabase.table("employees").select("*").eq("id", employee_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Employee not found")
    return res.data[0]
