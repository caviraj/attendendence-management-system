from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional
from ..database import supabase
from ..auth_utils import require_role
from datetime import date

router = APIRouter(prefix="/leaves", tags=["Leaves"])

class LeaveApply(BaseModel):
    employee_id: int
    leave_type: str
    from_date: str
    to_date: str
    reason: str

class LeaveUpdate(BaseModel):
    status: str

@router.post("/apply")
def apply_leave(leave: LeaveApply, current_user: dict = Depends(require_role(["MD", "Admin", "Supervisor", "Ideal Fitter", "OE Sider"]))):
    """Apply for leave. Users can only apply for themselves unless they are MD/Admin"""
    if current_user["role"] not in ["MD", "Admin"] and current_user.get("employee_id") != leave.employee_id:
        raise HTTPException(status_code=403, detail="Cannot apply leave for another employee")
        
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not connected")
        
    res = supabase.table("leaves").insert(leave.dict()).execute()
    return res.data[0]

@router.get("/")
def get_leaves(current_user: dict = Depends(require_role(["MD", "Admin", "Supervisor"]))):
    """Get all leaves. MD/Admin see all, Supervisor sees OE Siders"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not connected")
        
    # Ideally, Supervisors should only see leaves for their team/OE siders.
    if current_user["role"] == "Supervisor":
        # Simplified: fetch leaves of OE Siders
        # Requires a join or fetching OE sider IDs first.
        # For simplicity in this demo, fetch all pending leaves and filter in frontend or do a complex query here.
        res = supabase.table("leaves").select("*, employees(name, role)").eq("status", "Pending").execute()
        # Filter in python for Supervisor
        filtered = [l for l in res.data if l.get("employees", {}).get("role") == "OE Sider"]
        return filtered
    else:
        # MD/Admin
        res = supabase.table("leaves").select("*, employees(name, role)").execute()
        return res.data

@router.put("/{leave_id}/approve")
def approve_leave(leave_id: int, update: LeaveUpdate, current_user: dict = Depends(require_role(["MD", "Admin", "Supervisor"]))):
    """Approve or reject a leave request"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not connected")
        
    # Check if supervisor is trying to approve a non-OE sider leave
    if current_user["role"] == "Supervisor":
        # Fetch leave to check applicant role
        leave_res = supabase.table("leaves").select("*, employees(role)").eq("id", leave_id).execute()
        if not leave_res.data:
            raise HTTPException(status_code=404, detail="Leave not found")
        if leave_res.data[0].get("employees", {}).get("role") != "OE Sider":
            raise HTTPException(status_code=403, detail="Supervisors can only approve OE Sider leaves")
            
    res = supabase.table("leaves").update({
        "status": update.status, 
        "approved_by": current_user.get("employee_id")
    }).eq("id", leave_id).execute()
    
    return res.data[0]
