from fastapi import Request, HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from .database import supabase
import jwt
from jwt import PyJWKClient
import os

security = HTTPBearer(auto_error=False)

# Supabase JWKS URL for verifying tokens
SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
JWKS_URL = f"{SUPABASE_URL}/auth/v1/.well-known/jwks.json"

jwks_client = PyJWKClient(JWKS_URL) if SUPABASE_URL else None

def get_current_user(request: Request, credentials: HTTPAuthorizationCredentials = Security(security)):
    # Support for frontend mock login
    mock_role = request.headers.get("X-Mock-Role")
    if mock_role:
        return {"supabase_auth_uid": "mock-uid", "role": mock_role}
        
    if not jwks_client:
        return {"supabase_auth_uid": "mock-uid", "role": "MD"}
        
    token = credentials.credentials
    try:
        # Fetch the signing key from the JWKS endpoint
        signing_key = jwks_client.get_signing_key_from_jwt(token)
        
        # Verify the JWT token
        payload = jwt.decode(
            token, 
            signing_key.key, 
            algorithms=["RS256"], 
            audience="authenticated", 
            options={"verify_aud": True}
        )
        
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        
        # Get user details from our users table
        if supabase:
            res = supabase.table("users").select("*, employees(role)").eq("supabase_auth_uid", user_id).execute()
            if not res.data:
                # If user exists in auth but not in our users table, we might want to let them be an 'Unassigned' role
                # or block them. For now, we block.
                raise HTTPException(status_code=401, detail="User not found in system")
            return res.data[0]
            
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.PyJWTError as e:
        raise HTTPException(status_code=401, detail=f"Could not validate credentials: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=401, detail="Authentication failed")

def require_role(allowed_roles: list[str]):
    def role_checker(current_user: dict = Security(get_current_user)):
        user_role = current_user.get("role")
        # Handle the joined employee role if it exists
        if current_user.get("employees"):
             user_role = current_user["employees"].get("role", user_role)
             
        # Normalize MD / Admin to match MD or Admin allowed roles
        if user_role == "MD / Admin":
            if "MD" in allowed_roles or "Admin" in allowed_roles:
                return current_user

        if user_role not in allowed_roles:
            raise HTTPException(status_code=403, detail="Operation not permitted for this role")
        return current_user
    return role_checker
