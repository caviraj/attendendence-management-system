from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from ..database import supabase

router = APIRouter(prefix="/auth", tags=["Auth"])

class LoginRequest(BaseModel):
    username: str
    password: Optional[str] = None

@router.post("/login")
def login(payload: LoginRequest):
    username = payload.username
    password = payload.password
    
    if username == "super":
        if password == "super":
            return {
                "name": "Super User",
                "role": "MD / Admin",
                "shift": "Day Shift",
                "token": "super-mock-token",
                "user_id": 9999
            }
        else:
            raise HTTPException(status_code=401, detail="Invalid password for superuser")
            
    # Fallback to checking employee database by name
    if not supabase:
        raise HTTPException(status_code=500, detail="Database not connected")
        
    res = supabase.table("employees").select("*").eq("name", username).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Employee not found")
        
    emp = res.data[0]
    return {
        "name": emp["name"],
        "role": emp["role"],
        "shift": emp["shift"],
        "token": f"mock-token-{emp['id']}",
        "user_id": emp["id"]
    }
