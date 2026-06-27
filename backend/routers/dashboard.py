from fastapi import APIRouter, HTTPException, Depends
from ..database import supabase
from ..auth_utils import require_role
from datetime import datetime

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats")
def get_dashboard_stats(current_user: dict = Depends(require_role(["MD", "Admin", "Supervisor", "Ideal Fitter", "OE Sider"]))):
    """Get dynamic stats for the dashboard"""
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not connected")
        
    try:
        # 1. Get total employees
        emp_res = supabase.table("employees").select("id", count="exact").execute()
        total_employees = emp_res.count if emp_res.count is not None else len(emp_res.data)
        
        # 2. Get today's attendance (present today)
        today_str = datetime.now().strftime("%Y-%m-%d")
        att_res = supabase.table("attendance").select("id", count="exact").eq("date", today_str).execute()
        present_today = att_res.count if att_res.count is not None else len(att_res.data)
        
        # 3. Get today's leaves (Approved) and who is on leave
        leaves_res = supabase.table("leaves").select("status, from_date, to_date, employees(name)").lte("from_date", today_str).gte("to_date", today_str).execute()
        
        today_leave_employees = []
        if leaves_res.data:
            for item in leaves_res.data:
                if item.get("status") == "Approved" and item.get("employees"):
                    today_leave_employees.append(item["employees"]["name"])
                    
        today_leaves_count = len(today_leave_employees)
        
        return {
            "total_employees": total_employees,
            "present_today": present_today,
            "today_leaves_count": today_leaves_count,
            "today_leave_employees": today_leave_employees
        }
    except Exception as e:
        # Fallback if there's an error evaluating
        return {
            "total_employees": 0,
            "present_today": 0,
            "today_leaves_count": 0,
            "today_leave_employees": []
        }
