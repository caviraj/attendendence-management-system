from fastapi import APIRouter, Depends
from ..auth_utils import require_role

router = APIRouter(prefix="/api", tags=["Mock Auth"])

@router.get("/mock-auth")
def mock_auth(current_user: dict = Depends(require_role(["Admin", "MD", "Supervisor", "Ideal Fitter", "OE Sider"]))):
    """Return mock authentication data for frontend testing"""
    return {"role": "Admin", "user_id": 0}
