# Test Cases — Investigate Enron (Member 5: Lakshmi)

| ID | Module | Test Case | Expected Result | Status |
|---|---|---|---|---|
| ML-01 | ML | Load cleaned dataset | Schema matches required fields with no crash | Pending Live Integration |
| ML-02 | ML | Anomaly score generation | Numeric scores, no NaN/Inf, reproducible | Pending Live Integration |
| NLP-01 | NLP | Text preprocessing & NER | Entities/keywords align with original email body | Pending Live Integration |
| NLP-02 | NLP | Empty/malformed email body | Handled gracefully without crashing | Pending Live Integration |
| BE-01 | Backend | Employee & email search API | Returns HTTP 200 with valid JSON | Pending Live Integration |
| FE-01 | Frontend | Dashboard charts & filters | Counts match backend; navigation works | Pending Live Integration |
| E2E-01 | E2E | Search -> Anomaly -> NLP -> Network | Consistent findings across views | Pending Live Integration |
