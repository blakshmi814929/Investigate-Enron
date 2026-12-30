# Frontend & End-to-End Test Cases

## Environment Notes
- **Frontend Location:** `frontend/` (React + Vite)
- **Testing Status:** Live UI and end-to-end integration tests are currently blocked by the backend startup failure (`BE-01`: `FileNotFoundError` on hardcoded `../maildir` in `investigation_backend/app.py`).

## Test Results

| Test ID | Test Case | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| **FE-01** | Dashboard load & layout rendering | Loads cleanly with summary cards and navigation | Blocked by backend startup crash (`BE-01`) | **Pending Live Integration** |
| **FE-02** | Anomaly detection table & filters | Displays 150 employee anomaly records from backend API | Blocked by backend startup crash (`BE-01`) | **Pending Live Integration** |
| **FE-03** | NLP email intelligence view | Displays email analysis metrics and charts from backend API | Blocked by backend startup crash (`BE-01`) | **Pending Live Integration** |
| **E2E-01** | Full frontend-to-backend integration flow | UI fetches live JSON from Flask API and renders without console/network errors | Blocked by backend startup crash (`BE-01`) and Python 3.11 dependency pin mismatch in `requirements.txt` | **Pending Live Integration** |