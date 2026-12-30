# Project Report — Investigate Enron

**Role:** Member 5 (Data, Testing & Documentation)  
**Repository:** `Investigate-Enron` (`main` branch)

## 1. Executive Summary
Member 5 audited the integrated outputs of the NLP email intelligence and ML anomaly detection modules, generated missing exploratory data analysis (EDA) charts, documented data quality and module test statuses, and verified backend startup/environment blockers without fabricating metrics.

## 2. Project Objectives
Validate dataset integrity, verify ML and NLP output artifacts, assess Flask backend and React frontend integration readiness, and deliver reproducible documentation for team review.

## 3. Repository Architecture
- `nlp_email_intelligence/outputs/`: Teammate NLP output artifacts (`email_analysis.csv`).
- `ml_anomaly_detection/outputs/`: Teammate ML output artifacts (`anomaly_results.csv`).
- `investigation_backend/`: Flask API (`app.py`, `utils/data_loader.py`, `requirements.txt`).
- `frontend/`: React + Vite web application.
- `data_testing_documentation/`: Validation reports, charts, test cases, notebooks, and project documentation.

## 4. Data Sources & Scope
- **NLP Dataset Artifact:** `email_analysis.csv` (2,000 rows, 13 columns, date range Dec 1, 2000 – Oct 31, 2001).
- **ML Dataset Artifact:** `anomaly_results.csv` (150 employee records).
- **Raw `maildir` Exclusion:** Excluded from GitHub due to size; not present in the local clone.

## 5. Data Quality Audit Results
- `email_analysis.csv`: 0 duplicate `email_id` values, 71 missing recipients, 26 missing subjects.
- `anomaly_results.csv`: 0 `NaN` or `Inf` values across audited records.
- Full breakdown recorded in `data_testing_documentation/reports/data_quality_report.md`.

## 6. Exploratory Data Analysis (EDA)
Audited existing report charts and generated the two missing visualizations:
- `data_testing_documentation/reports/chart_emails_per_employee.png`
- `data_testing_documentation/reports/chart_recipients.png`

## 7. NLP Email Intelligence Findings
Verified `email_analysis.csv` structure (2,000 rows × 13 columns) and temporal coverage (Dec 1, 2000 – Oct 31, 2001), noting missing recipient/subject fields as non-blocking data hygiene items.

## 8. ML Anomaly Detection Findings
Verified `anomaly_results.csv` (150 employees, zero `NaN`/`Inf` values) and confirmed reported model anomaly rates:
- Isolation Forest: 10%
- Local Outlier Factor (LOF): 10%
- One-Class SVM: 10.67%

## 9. Backend Architecture & Startup Testing
Tested `investigation_backend/app.py` on Windows PowerShell with Python 3.11. `BE-01` failed on startup due to `FileNotFoundError` when resolving hardcoded `../maildir` (`DATASET_PATH` in `app.py` lines 17–21).

## 10. Dependency & Environment Compatibility
`investigation_backend/requirements.txt` pins Python 3.12+-only packages (`numpy==2.5.5`, `networkx==3.7`, `scikit-learn==1.10.0`), blocking standard installation on Python 3.11. Temporary local workarounds were not committed.

## 11. Backend Test Case Summary
- `BE-01`: Fail (startup crash).
- `BE-02` – `BE-05`: Pending Live Integration (logged in `test_cases/backend_tests.md`).

## 12. Frontend & E2E Test Case Summary
- `FE-01` – `FE-03` and `E2E-01`: Pending Live Integration due to the `BE-01` backend startup blocker (logged in `test_cases/frontend_tests.md`).

## 13. Defect & Blocker Register
Tracked in `reports/testing_report.md`: missing recipients/subjects in NLP output, Python 3.11 dependency pins, and hardcoded `../maildir` startup crash.

## 14. Version Control & Git Workflow
Configured Git identity, committed EDA charts and test/quality updates (`7ad0595`), pushed `main` to `origin`, and removed temporary local install artifacts.

## 15. Security & Credential Hygiene
A classic Personal Access Token used during troubleshooting was exposed in chat; it must be revoked/deleted in GitHub Settings and no tokens should remain in `.git/config`.

## 16. Risks & Limitations
Live API/UI verification could not be completed locally without either the raw `maildir` archive or a backend fallback to pre-generated CSV/JSON outputs.

## 17. Recommendations for Teammates
- Update `investigation_backend/app.py` to check for `maildir` existence and optionally fall back to pre-generated outputs.
- Align `requirements.txt` constraints with the team's supported Python version (or document Python 3.12+ explicitly).
- Handle null recipients/subjects cleanly in API and UI layers.

## 18. Notebook & Artifact Checklist
- `reports/data_quality_report.md`: Updated.
- `reports/testing_report.md`: Updated.
- `test_cases/ml_tests.md`, `nlp_tests.md`, `backend_tests.md`, `frontend_tests.md`: Updated.
- `notebooks/dataset_exploration.ipynb`: Pending upload from Colab/Drive copy if not yet in the folder.

## 19. Reproducibility Notes
All CSV checks and chart generations were executed locally in VS Code PowerShell without altering teammate output CSVs.

## 20. Conclusion
Data validation, EDA chart generation, test case logging, and blocker diagnosis are complete and traceable to real repository artifacts, leaving only optional notebook upload and the final commit/push of the newest markdown files.