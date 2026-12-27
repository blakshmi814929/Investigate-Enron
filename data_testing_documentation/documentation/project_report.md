# Investigate Enron — Project Documentation (Member 5: Lakshmi)

## 1. Project Title
Investigate Enron — AI/ML Corporate Fraud Investigation System

## 2. Abstract
Investigate Enron analyzes corporate email communications from the Enron dataset using ML anomaly detection, NLP intelligence, network analysis, and an interactive dashboard to surface potentially suspicious activity.

## 3. Dataset Description
- **Source:** CMU Enron Email Dataset (https://www.cs.cmu.edu/~enron/)
- **Characteristics:** ~0.5M messages across ~150 users, no attachments, redacted entries, and placeholder addresses such as `no_address@enron.com`.
- **Current Run Scope:** 6-row smoke-test sample in Google Colab (full 1.7 GB corpus not downloaded locally due to size and time limits).

## 4. Methodology & Architecture
- **Data Layer:** Standardized schema (`email_id`, `sender`, `recipient`, `cc`, `date`, `subject`, `body`, plus `date_parsed`), deduplication, address normalization, and missing-value auditing.
- **System Modules (Team):** ML anomaly detection (`ml_anomaly_detection`), NLP intelligence (`nlp_email_intelligence`), backend API (`investigation_backend`), frontend dashboard, and QA/docs (`data_testing_documentation`).

## 5. Results & Visualisations
Executed in Google Colab and saved under `data_testing_documentation/reports/`:
- `data_quality_report.md`
- `chart_senders.png`
- `chart_missing.png`
- `chart_activity.png`

## 6. Testing & Limitations
- Test cases are documented in `data_testing_documentation/test_cases/all_module_tests.md`.
- **Limitations:** Full CMU corpus not yet processed locally; live ML, NLP, API, frontend, and end-to-end tests remain `Pending Live Integration` until teammates share deployed endpoints and screenshots.

## 7. References
1. CMU Enron Email Dataset: https://www.cs.cmu.edu/~enron/
