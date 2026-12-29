# Data Quality Report — Investigate Enron

- **Owner:** Lakshmi (Member 5 — Data Preparation, Testing & Documentation)
- **Official Source:** CMU Enron Email Dataset (`https://www.cs.cmu.edu/~enron/`)
- **Audited Integrated Outputs:** `nlp_email_intelligence/outputs/email_analysis.csv` and `ml_anomaly_detection/outputs/anomaly_results.csv`

## 1. Dataset & Audit Summary
| Metric | Value |
|---|---|
| Integrated NLP Email Records | 2,000 rows × 13 columns |
| Duplicate `email_id` Count | 0 |
| Missing `recipient` Values | 71 (3.55%) |
| Missing `subject` Values | 26 (1.30%) |
| Date Range Covered | Dec 1, 2000 – Oct 31, 2001 |
| Integrated ML Employee Records | 150 employees × 13 columns |
| ML `NaN` / `Inf` Values | 0 `NaN`, 0 `Inf` |

## 2. ML Anomaly Detection Summary (`model_summary.csv`)
| Model | Normal Employees | Anomalous Employees | Anomaly Percentage |
|---|---|---|---|
| Isolation_Forest | 135 | 15 | 10.00% |
| LOF | 135 | 15 | 10.00% |
| One_Class_SVM | 134 | 16 | 10.67% |

## 3. Preprocessing & Validation Decisions
- Preserved original `email_id` values across cleaning and downstream modules (0 duplicates verified).
- Kept financial terms, transaction references, names, and full body context intact.
- Normalised sender/recipient email addresses (`strip().lower()`) and standardised timestamps via `pandas.to_datetime(..., errors="coerce")`.
- Modular cleaning and validation scripts committed under `src/data_cleaning.py` and `src/data_validation.py`.

## 4. Exploratory Data Analysis Charts
- `chart_emails_per_employee.png` — Top 10 employees by emails sent (n=2,000)
- `chart_recipients.png` — Top 10 most frequent recipients (n=2,000)
- `chart_senders.png`, `chart_missing.png`, `chart_activity.png` — Initial EDA visuals