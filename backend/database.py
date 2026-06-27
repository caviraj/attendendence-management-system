import os
from supabase import create_client, Client
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).parent / ".env"
load_dotenv(dotenv_path=env_path)

url: str = os.environ.get("SUPABASE_URL", "")
key: str = os.environ.get("SUPABASE_KEY", "")

# Initialize Supabase client only if credentials are provided
supabase: Client | None = None
if url and key:
    supabase = create_client(url, key)
else:
    print("WARNING: Supabase credentials not found. Database operations will fail.")
