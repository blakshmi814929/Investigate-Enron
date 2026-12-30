# Backend API Test Cases

## Environment Notes
- **Local Python Version:** Python 3.11
- **Dependency Blocker:** `investigation_backend/requirements.txt` pins Python 3.12+-only package versions (`numpy==2.5.5`, `networkx==3.7`, `scikit-learn==1.10.0`), which causes `pip install` to fail on Python 3.11.
- **Workaround Used for Startup Test:** Filtered out those strict pins and installed compatible Python 3.11 versions (`flask==3.1.3`, `flask-cors==6.0.5`, `numpy==2.4.6`, `pandas==3.0.6`, `networkx==3.6.1`, `scikit-learn==1.9.1`).

## Test Results

| Test ID | Test Case | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| **BE-01** | Start Flask backend (`python app.py`) | Server starts cleanly on localhost without errors | Crashes on startup with `FileNotFoundError: [WinError 3] The system cannot find the path specified: 'C:\Users\dblak\Investigate-Enron\maildir'`. `app.py` lines 17–21 hardcode `../maildir` and immediately call `load_dataset(DATASET_PATH)`. | **Fail** |
| **BE-02** | Health / root endpoint | Returns HTTP 200 | Blocked by `BE-01` startup crash | **Pending Live Integration** |
| **BE-03** | Employee / anomaly API endpoint | Returns employee anomaly data | Blocked by `BE-01` startup crash | **Pending Live Integration** |
| **BE-04** | Email intelligence / NLP API endpoint | Returns parsed email metrics | Blocked by `BE-01` startup crash | **Pending Live Integration** |
| **BE-05** | Invalid route / error handling | Returns clean HTTP 404/400 JSON | Blocked by `BE-01` startup crash | **Pending Live Integration** |