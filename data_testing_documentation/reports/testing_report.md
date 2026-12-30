# Integrated Testing & Bug Report — Investigate Enron

**Prepared by:** Lakshmi (Member 5 — Data, Testing & Documentation)  
**Scope:** Real dataset validation, ML/NLP output audits, backend startup testing, and frontend integration readiness.

## 1. Summary of Test Status
| Module | Test Log File | Status Summary |
| --- | --- | --- |
| **NLP Email Intelligence** | `test_cases/nlp_tests.md` | Audited real output (`email_analysis.csv`): 2,000 rows, 13 columns, 0 duplicate `email_id`s, 71 missing recipients, 26 missing subjects, date range Dec 1, 2000 – Oct 31, 2001. |
| **ML Anomaly Detection** | `test_cases/ml_tests.md` | Audited real output (`anomaly_results.csv`): 150 employee records, 0 `NaN`/`Inf` values. Anomaly rates verified: Isolation Forest (10%), LOF (10%), One-Class SVM (10.67%). |
| **Backend API (`investigation_backend/`)** | `test_cases/backend_tests.md` | **BE-01: Fail** (startup crash). `BE-02`–`BE-05`: Pending Live Integration. |
| **Frontend & E2E (`frontend/`)** | `test_cases/frontend_tests.md` | `FE-01`–`FE-03`, `E2E-01`: Pending Live Integration (blocked by `BE-01`). |

## 2. Logged Bugs & Blockers
| Bug ID | Severity | Area | Description & Root Cause | Recommended Fix |
| --- | --- | --- | --- | --- |
| **BLK-01 / BLK-02** | Low (Data Quality) | NLP Output (`email_analysis.csv`) | 71 missing recipient values and 26 missing subject values out of 2,000 records. | Handle null recipients/subjects gracefully in backend API serialization and frontend table rendering. |
| **BLK-03** | High (Environment) | `investigation_backend/requirements.txt` | Pins Python 3.12+-only package versions (`numpy==2.5.5`, `networkx==3.7`, `scikit-learn==1.10.0`), causing `pip install` to fail on Python 3.11. | Loosen strict pins or document Python 3.12+ as a strict prerequisite in `README.md`. |
| **BLK-04** | Critical (Startup) | `investigation_backend/app.py` (lines 17–21) | Hardcodes `DATASET_PATH = ../maildir` and immediately calls `load_dataset(DATASET_PATH)` on startup. Because raw `maildir` is excluded from GitHub, starting the server crashes with `FileNotFoundError: [WinError 3] The system cannot find the path specified`. | Add a graceful fallback to pre-generated CSV/JSON outputs or validate path existence before calling `load_dataset()`. |

## 3. Environment Details
- **OS / Shell:** Windows / VS Code PowerShell
- **Local Python Version:** Python 3.11
- **Workaround Packages Installed (Uncommitted):** `flask==3.1.3`, `flask-cors==6.0.5`, `numpy==2.4.6`, `pandas==3.0.6`, `networkx==3.6.1`, `scikit-learn==1.9.1`.