# ML Anomaly Detection Test Cases

- **Module:** `ml_anomaly_detection`
- **Audited Outputs:** `anomaly_results.csv` (150 × 13), `model_summary.csv` (3 × 4), `top_10_anomalous_employees.csv` (10 × 13)

| ID | Test Area | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| ML-01 | Dataset loading & schema | Loads cleaned dataset with required columns without crashing | 150 employee records × 13 columns present in `anomaly_results.csv` | Pass |
| ML-02 | Feature extraction | Extracts numerical/behavioural features (`total_emails`, `after_hours_emails`, `weekend_emails`, etc.) | Feature columns verified in `employee_features.csv` and `top_10_anomalous_employees.csv` | Pass |
| ML-03 | Model execution & valid scores | Generates anomaly outputs with no `NaN`/`Inf` values | 3 models ran (`Isolation_Forest`: 15/150, `LOF`: 15/150, `One_Class_SVM`: 16/150); **0 `NaN`, 0 `Inf`** | Pass |
| ML-04 | Reproducibility | Repeated runs on identical input match | Not yet re-executed locally | Pending Live Integration |
| ML-05 | Non-hardcoded check | Outputs vary dynamically across models and employees | Different anomaly counts across models (15 vs 15 vs 16) | Pass |