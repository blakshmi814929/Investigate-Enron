# InvestigateEnron – AI/ML Anomaly Detection Module

## 1. Project Overview

The InvestigateEnron AI/ML Anomaly Detection Module is designed to analyse employee email communication patterns using the Enron Email Dataset.

The system uses unsupervised machine learning algorithms to identify unusual communication behaviour among employees.

It analyses features such as:
- Total email activity.
- After-hours email activity.
- Weekend email activity.
- External email communication.
- Average email body length.
- Average number of recipients.
- Suspicious keyword frequency.

The main objective is to identify unusual communication patterns that may require further investigation.

**Important:** An anomaly indicates unusual behaviour, not confirmed fraud or misconduct.

## 2. Objectives

- Analyse the Enron email dataset.
- Extract useful information from email records.
- Perform data preprocessing and feature engineering.
- Apply unsupervised machine learning algorithms.
- Identify employees with unusual communication patterns.
- Compare multiple anomaly detection algorithms.
- Generate employee-level anomaly reports.
- Provide results for integration with the main InvestigateEnron application.

## 3. Dataset

**Dataset:** CMU Enron Email Dataset

**Dataset location:**

`enron_mail_20150507/enron_mail_20150507/maildir`

Dataset information from the initial inspection:
- Employee mailboxes: 150
- Email records: 517,401
- Failed email preprocessing records: 0

Email information extracted includes:
- Sender
- Receiver
- CC and BCC
- Subject
- Date
- Message ID
- Email body

## 4. Technologies Used

| Technology | Purpose |
|---|---|
| Python | Main programming language |
| Pandas | Data manipulation |
| NumPy | Numerical operations |
| Scikit-learn | Machine learning algorithms |
| Matplotlib | Data visualization |
| Seaborn | Statistical visualization |
| Joblib | Model saving and loading |
| Jupyter Notebook | Data analysis and experimentation |

## 5. Machine Learning Algorithms

Three unsupervised machine learning algorithms are implemented and compared.

### 5.1 Isolation Forest

Isolation Forest is the primary anomaly detection algorithm.

It identifies unusual observations by isolating data points using randomly selected features and split values.

Employees that are easier to isolate are considered more unusual.

### 5.2 Local Outlier Factor (LOF)

LOF identifies unusual observations by comparing the local density of an employee's behaviour with the density of neighbouring employees.

It helps identify employees whose communication patterns differ from nearby observations.

### 5.3 One-Class Support Vector Machine

One-Class SVM learns a boundary around the observed data and identifies observations outside the learned boundary as anomalies.

It provides an additional algorithm for comparison.

## 6. Model Comparison Results

The following results were obtained during the experiment:

| Algorithm | Normal Employees | Anomalous Employees | Anomaly Percentage |
|---|---:|---:|---:|
| Isolation Forest | 135 | 15 | 10.00% |
| Local Outlier Factor | 135 | 15 | 10.00% |
| One-Class SVM | 134 | 16 | 10.67% |

Seven employees were consistently flagged by all three algorithms.

These results represent anomaly detection outputs, not verified fraud cases.

Isolation Forest was selected as the primary model for the project.

## 7. Project Structure

```text
ml_anomaly_detection/
│
├── data/
│
├── notebooks/
│   └── anomaly_analysis.ipynb
│
├── src/
│   ├── inspect_dataset.py
│   ├── preprocessing.py
│   ├── feature_engineering.py
│   ├── anomaly_detection.py
│   └── evaluation.py
│
├── models/
│   └── anomaly_model.pkl
│
├── outputs/
│   ├── processed_emails.csv
│   ├── employee_features.csv
│   ├── anomaly_results.csv
│   ├── anomaly_distribution.png
│   ├── anomaly_pie_chart.png
│   ├── top_10_anomalous_employees.csv
│   ├── model_comparison.csv
│   ├── model_summary.csv
│   ├── consensus_anomaly_employees.csv
│   └── employee_anomaly_explanations.csv
│
├── requirements.txt
└── README.md
```

## 8. Installation and Setup

### Step 1: Install Python

Install Python 3.12 or another compatible Python version.

### Step 2: Create a virtual environment

```bash
python -m venv venv
```

### Step 3: Activate the environment

Windows:

```bash
venv\Scripts\activate
```

### Step 4: Install dependencies

```bash
pip install -r requirements.txt
```

### Step 5: Configure the dataset path

Update the dataset path in the preprocessing script if your dataset is stored in a different location.

### Step 6: Run preprocessing

```bash
python src/preprocessing.py
```

### Step 7: Perform feature engineering

```bash
python src/feature_engineering.py
```

### Step 8: Run anomaly detection

```bash
python src/anomaly_detection.py
```

### Step 9: Generate evaluation results

```bash
python src/evaluation.py
```

**Note:** These commands assume the scripts use project-relative paths and that the expected input files have already been generated.

## 9. Output Files

| File | Description |
|---|---|
| processed_emails.csv | Preprocessed email records |
| employee_features.csv | Extracted employee-level features |
| anomaly_results.csv | Employee anomaly predictions and scores |
| anomaly_distribution.png | Anomaly distribution chart |
| anomaly_pie_chart.png | Normal versus anomaly pie chart |
| top_10_anomalous_employees.csv | Ten employees with lowest Isolation Forest scores |
| model_comparison.csv | Predictions from all three algorithms |
| model_summary.csv | Summary of model comparison |
| consensus_anomaly_employees.csv | Employees flagged by all three algorithms |
| employee_anomaly_explanations.csv | Preliminary behavioural explanations |

## 10. Integration with the Main Application

This module is developed separately from the main InvestigateEnron frontend.

The machine learning module provides output files that can be consumed by the frontend or backend.

Important integration files:

- `anomaly_results.csv`
- `employee_features.csv`
- `employee_anomaly_explanations.csv`
- `anomaly_model.pkl`

The main application can use these outputs to display employee communication statistics, anomaly classifications, anomaly scores and possible behavioural explanations.

The model can also be loaded in a Python backend using:

```python
import joblib

model = joblib.load("models/anomaly_model.pkl")
```

For new predictions, the input data must contain the same features, preprocessing and feature order used during training.

## 11. Limitations

- The system uses unsupervised learning because verified anomaly labels are not available.
- Anomaly detection does not prove fraudulent activity.
- The contamination parameter influences the number of observations classified as anomalies.
- Employee features are currently based on mailbox records, not exclusively on sent emails.
- External email classification uses a simplified domain-based rule and requires further validation.
- Keyword-based features may not always indicate unusual behaviour.
- Model comparison counts alone cannot establish model accuracy.

## 12. Future Enhancements

- Improve sender and recipient extraction.
- Develop more accurate employee communication profiles.
- Introduce temporal anomaly detection.
- Use graph-based email communication analysis.
- Add explainable machine learning techniques.
- Integrate real-time anomaly detection.
- Connect predictions to the main InvestigateEnron dashboard.
- Evaluate the system using verified labels if they become available.

## 13. Conclusion

The InvestigateEnron AI/ML Anomaly Detection Module applies unsupervised machine learning to analyse employee email communication patterns.

By implementing and comparing Isolation Forest, Local Outlier Factor and One-Class SVM, the system identifies unusual behavioural patterns that can be investigated further.

The module provides structured anomaly results and behavioural analysis outputs for integration with the main InvestigateEnron application.

---

**Project:** InvestigateEnron  
**Module:** AI/ML Development – Anomaly Detection  
**Primary Algorithm:** Isolation Forest  
**Programming Language:** Python