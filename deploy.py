import os
import shutil
import sys

def deploy():
    # Define paths
    base_dir = os.path.dirname(os.path.abspath(__file__))
    frontend_dist = os.path.join(base_dir, "angular-frontend", "dist", "angular-frontend", "browser")
    
    # Fallback to older Angular build structure if needed
    if not os.path.exists(frontend_dist):
        frontend_dist = os.path.join(base_dir, "angular-frontend", "dist", "angular-frontend")

    backend_static = os.path.join(base_dir, "backend", "static")

    if not os.path.exists(frontend_dist):
        print(f"Error: Frontend build directory not found at {frontend_dist}")
        print("Please make sure 'npm run build' completed successfully in 'angular-frontend'.")
        sys.exit(1)

    print(f"Found frontend build at: {frontend_dist}")
    
    # Clean the static directory if it exists
    if os.path.exists(backend_static):
        print(f"Cleaning existing backend static folder...")
        shutil.rmtree(backend_static)
        
    print(f"Copying build files to backend static folder...")
    shutil.copytree(frontend_dist, backend_static)
    
    print("========================================")
    print("Deployment completed successfully!")
    print("The backend is now ready to serve the full application.")
    print(f"Run the backend with: uvicorn main:app --reload (from the backend directory)")
    print("========================================")

if __name__ == "__main__":
    deploy()
