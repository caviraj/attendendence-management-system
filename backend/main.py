from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from .database import supabase

app = FastAPI(title="Spinning Mill EMS API", version="1.0")

# CORS setup for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev, we'll allow all. Change to frontend URL in prod.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    import os
    from fastapi.responses import FileResponse
    index_path = os.path.join(os.path.dirname(__file__), "static", "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "Welcome to Spinning Mill EMS API"}

@app.get("/health")
def health_check():
    return {"status": "healthy", "supabase_connected": supabase is not None}

from .routers.employees import router as employees_router
from .routers.ocr import router as ocr_router
from .routers.dashboard import router as dashboard_router
from .routers.leaderboard import router as leaderboard_router
from .routers.leaves import router as leaves_router
from .routers.mock_auth import router as mock_auth_router
from .routers.auth import router as auth_router

app.include_router(employees_router, prefix="/api")
app.include_router(ocr_router, prefix="/api")
app.include_router(dashboard_router, prefix="/api")
app.include_router(leaderboard_router, prefix="/api")
app.include_router(leaves_router, prefix="/api")
app.include_router(mock_auth_router, prefix="/api")
app.include_router(auth_router, prefix="/api")


import os
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# Login endpoint removed per user request

# Mount static files for the Angular frontend
# We place this at the very bottom so it doesn't override our API routes.
# API routes should ideally be prefixed with /api, but since we already have routes mounted at root,
# we need to be careful. The easiest way for a deploy build is to mount the frontend at the root.

# Fix API Prefixing by mounting the routers under /api (Optional, but safer)
# Since the Angular app expects /employees, /ocr, etc., we can just mount static files, 
# and explicitly handle fallback to index.html for Angular routing.

static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.exists(static_dir):
    @app.get("/{full_path:path}")
    async def serve_angular(full_path: str):
        # Exception for known API routes
        api_routes = ["employees", "whatsapp", "ocr", "leaves", "salary", "dashboard", "leaderboard", "api", "health"]
        if full_path and full_path.split("/")[0] in api_routes:
            raise HTTPException(status_code=404, detail="API Route Not Found")
        
        # Check if the requested file actually exists in the static directory
        file_path = os.path.join(static_dir, full_path)
        if full_path and os.path.isfile(file_path):
            return FileResponse(file_path)
            
        # Otherwise, fallback to index.html for Angular routing
        index_path = os.path.join(static_dir, "index.html")
        if os.path.exists(index_path):
            return FileResponse(index_path)
            
        return {"message": "Frontend not built yet"}
