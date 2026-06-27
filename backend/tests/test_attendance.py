import pytest
from fastapi.testclient import TestClient
from pathlib import Path
import sys
import os

# Add project root to path
sys.path.append(str(Path(__file__).resolve().parents[2]))

from backend.main import app

client = TestClient(app)

def test_mock_auth():
    response = client.get("/api/mock-auth")
    assert response.status_code == 200
    data = response.json()
    assert data["role"] == "Admin"

def test_upload_attendance_card():
    # Mock upload using a dummy image file (could be any binary)
    dummy_file_path = Path(__file__).parent / "dummy.jpg"
    dummy_file_path.write_bytes(b"fakeimagecontent")
    with open(dummy_file_path, "rb") as f:
        files = {"file": ("dummy.jpg", f, "image/jpeg")}
        # Provide hourly_wage as form data
        response = client.post("/api/ocr/upload-card", data={"hourly_wage": "100"}, files=files)
    assert response.status_code == 200
    json = response.json()
    # Expect extracted fields in response
    for key in ["emp_id", "name", "hours", "shift", "supervisor", "salary"]:
        assert key in json

def test_leaderboard():
    response = client.get("/api/leaderboard?period=all")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    # Each item should contain employee data
    for entry in data:
        assert "employee_id" in entry
        assert "total_hours" in entry
        assert "rank" in entry

def test_upload_bulk_attendance_sheet():
    dummy_file_path = Path(__file__).parent / "dummy_bulk.jpg"
    dummy_file_path.write_bytes(b"Date: 2026-06-27\n1 Rajesh 8.5\n2 Shyam 9.0 Night Shift\n")
    with open(dummy_file_path, "rb") as f:
        files = {"file": ("dummy_bulk.jpg", f, "image/jpeg")}
        response = client.post("/api/ocr/upload-bulk-sheet", files=files)
    
    assert response.status_code == 200
    json = response.json()
    assert "records" in json
    # Clean up
    if dummy_file_path.exists():
        dummy_file_path.unlink()

def test_save_bulk_attendance():
    payload = [
        {
            "employee_id": 1,
            "date": "2026-06-27",
            "shift": "Day Shift",
            "hours_worked": 8.5,
            "card_photo_url": "http://mock-photo.url",
            "ocr_raw_text": "Mock upload test"
        }
    ]
    response = client.post("/api/ocr/save-bulk-attendance", json=payload)
    assert response.status_code == 200
    json = response.json()
    assert "saved_count" in json

