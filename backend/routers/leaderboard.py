from fastapi import APIRouter, HTTPException, Depends
from typing import List
from ..database import supabase
from ..auth_utils import require_role
from datetime import datetime, timedelta

router = APIRouter(prefix="/leaderboard", tags=["Leaderboard"])

@router.get("/")
def get_leaderboard(
    period: str = "week", # week, month, or all
    current_user: dict = Depends(require_role(["Supervisor", "MD", "Admin", "OE Sider", "Ideal Fitter"]))
):
    """
    Get the leaderboard of employees based on hours worked.
    By default, fetches the current week's leaderboard.
    """
    if not supabase:
        # Mock Data if supabase is not connected
        return {
            "message": "Mock Leaderboard (Supabase not connected)",
            "leaderboard": [
                {"rank": 1, "emp_id": 101, "name": "Raja", "total_hours": 45.5},
                {"rank": 2, "emp_id": 102, "name": "Kannan", "total_hours": 42.0},
                {"rank": 3, "emp_id": 103, "name": "Suresh", "total_hours": 39.5}
            ]
        }

    try:
        # We need to get all attendance records, group by employee, and sum hours.
        # Supabase Python client doesn't support complex aggregations/joins perfectly without RPC.
        # So we'll fetch attendance within the period, then fetch employees, and merge them in Python.
        
        # Calculate date range
        today = datetime.now()
        start_date = today
        if period == "week":
            start_date = today - timedelta(days=today.weekday()) # Monday of this week
        elif period == "month":
            start_date = today.replace(day=1) # 1st of this month
        else:
            start_date = today - timedelta(days=3650) # Very old date for 'all'
            
        start_str = start_date.strftime("%Y-%m-%d")
        
        att_res = supabase.table("attendance").select("employee_id, hours_worked").gte("date", start_str).execute()
        
        if not att_res.data:
            return {"leaderboard": []}
            
        # Aggregate hours
        emp_hours = {}
        for record in att_res.data:
            emp_id = record["employee_id"]
            hours = record.get("hours_worked") or 0.0
            emp_hours[emp_id] = emp_hours.get(emp_id, 0.0) + float(hours)
            
        if not emp_hours:
             return {"leaderboard": []}
             
        # Get employee names
        emp_ids = list(emp_hours.keys())
        emp_res = supabase.table("employees").select("id, name").in_("id", emp_ids).execute()
        
        emp_names = {}
        if emp_res.data:
            for emp in emp_res.data:
                emp_names[emp["id"]] = emp["name"]
                
        # Build Leaderboard
        leaderboard = []
        for emp_id, hours in emp_hours.items():
            leaderboard.append({
                "emp_id": emp_id,
                "name": emp_names.get(emp_id, "Unknown"),
                "total_hours": round(hours, 2)
            })
            
        # Sort by total_hours descending
        leaderboard.sort(key=lambda x: x["total_hours"], reverse=True)
        
        # Add rank
        for index, entry in enumerate(leaderboard):
            entry["rank"] = index + 1
            
        return {"leaderboard": leaderboard}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate leaderboard: {str(e)}")
