# InvestigateEnron -- AI/ML Anomaly Detection Module

## 1. Project Overview

The InvestigateEnron AI/ML Anomaly Detection Module analyses employee
email communication patterns using the CMU Enron Email Dataset.

It uses unsupervised machine learning to identify unusual communication
behaviour that may require further investigation.

The module analyses employee-level features such as:

-   Total email activity.
-   After-hours email activity.
-   Weekend email activity.
-   External email communication.
-   Average email body length.
-   Average number of recipients.
-   Suspicious keyword frequency.

**Important:** An anomaly indicates an unusual pattern. It is not proof
of fraud, misconduct, or wrongdoing.

## 2. Objectives

-   Analyse the Enron email dataset.
-   Extract and preprocess email information.
-   Perform employee-level feature engineering.
-   Apply and compare unsupervised machine learning algorithms.
-   Identify employees with unusual communication patterns.
-   Generate structured employee-level anomaly reports.
-   Provide outputs for integration with the main InvestigateEnron
    application.

## 3. Dataset

**Dataset:** CMU Enron Email Dataset

**Expected dataset location:** The `maildir` directory must be placed in
the root directory of the Investigate-Enron repository:

``` text
Investigate-Enron/
├── maildir/
├── investigation_backend/
├── ml_anomaly_detection/
│   ├── notebooks/
│   ├── src/
│   ├── models/
│   ├── outputs/
│   └── requirements.txt
└── ...
```

The preprocessing script resolves this location relative to its own
file. No manual path edit is required when the repository has this
structure.

Dataset information from the completed preprocessing run:

-   Employee mailboxes: 150
-   Email records processed: 517,401
-   Failed email preprocessing records: 0

The preprocessing pipeline extracts information including sender,
recipients, CC, BCC, subject, date, message ID, and email body, where
available in the source messages.

## 4. Technologies Used

  Technology         Purpose
  ------------------ ------------------------------------------------
  Python             Main programming language
  Pandas             Data manipulation and aggregation
  NumPy              Numerical operations
  Scikit-learn       Anomaly detection algorithms and preprocessing
  Matplotlib         Data visualization
  Joblib             Saving and loading the trained model
  Jupyter Notebook   Experimentation and model comparison
  IPykernel          Jupyter notebook kernel

The source scripts use Pandas, Scikit-learn, Matplotlib, and Joblib.
NumPy and the notebook-related packages are used in the analysis
notebook and development workflow.

## 5. Machine Learning Algorithms

Three unsupervised algorithms are implemented and compared.

### 5.1 Isolation Forest

Isolation Forest is the primary anomaly detection algorithm. It isolates
observations using randomly selected features and split values.
Observations that are easier to isolate receive more unusual scores.

### 5.2 Local Outlier Factor (LOF)

LOF compares the local density of an observation with the density of its
neighbours. It identifies observations whose feature patterns differ
from nearby observations.

### 5.3 One-Class Support Vector Machine

One-Class SVM learns a boundary around the observed data and identifies
observations outside that boundary as anomalies.

## 6. Model Comparison Results

The latest generated model comparison reports the following results:

  -----------------------------------------------------------------------
  Algorithm        Normal Employees          Anomalous Anomaly Percentage
                                             Employees 
  -------------- ------------------ ------------------ ------------------
  Isolation                     135                 15             10.00%
  Forest                                               

  Local Outlier                 135                 15             10.00%
  Factor                                               

  One-Class SVM                 132                 18             12.00%
  -----------------------------------------------------------------------

Five employees were flagged by all three algorithms in the latest
consensus output.

Isolation Forest is used as the primary model for the main anomaly
results. The comparison counts describe the models' outputs; they do not
measure accuracy because verified ground-truth anomaly labels are not
available.

## 7. Project Structure

The ML module is located inside the main repository:

``` text
Investigate-Enron/
├── maildir/                         # Enron dataset (kept outside the ML module)
└── ml_anomaly_detection/
    ├── notebooks/
    │   └── anomaly_analysis.ipynb
    ├── src/
    │   ├── inspect_dataset.py
    │   ├── preprocessing.py
    │   ├── feature_engineering.py
    │   ├── anomaly_detection.py
    │   └── evaluation.py
    ├── models/
    │   └── anomaly_model.pkl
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
    ├── requirements.txt
    └── README.md
```

Generated CSV files, charts, and the model are stored in `outputs/` and
`models/`. The raw dataset is stored in the repository-level `maildir/`
directory.

## 8. Installation and Setup

### Step 1: Install Python

Use a Python version compatible with the pinned package versions in
`requirements.txt`.

### Step 2: Open the repository

Open a terminal at the root of the `Investigate-Enron` repository.

### Step 3: Create and activate a virtual environment

Windows PowerShell:

``` powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

If the project already has an active virtual environment with the
required packages, it can be reused.

### Step 4: Move into the ML module directory

``` powershell
cd ml_anomaly_detection
```

### Step 5: Install dependencies

``` powershell
python -m pip install -r requirements.txt
```

### Step 6: Check the dataset location

Ensure that the dataset is available at:

``` text
Investigate-Enron/maildir/
```

The preprocessing script uses this project-relative location
automatically.

### Step 7: Run preprocessing

From inside `ml_anomaly_detection/`:

``` powershell
python src/preprocessing.py
```

This generates `outputs/processed_emails.csv`.

### Step 8: Perform feature engineering

``` powershell
python src/feature_engineering.py
```

This generates `outputs/employee_features.csv`.

### Step 9: Run Isolation Forest anomaly detection

``` powershell
python src/anomaly_detection.py
```

This generates `outputs/anomaly_results.csv` and saves the trained
pipeline to `models/anomaly_model.pkl`.

### Step 10: Generate evaluation charts

``` powershell
python src/evaluation.py
```

This generates the anomaly distribution and pie charts in the `outputs/`
directory.

### Notebook experiments

The three-model comparison and additional employee-level reports are
generated through `notebooks/anomaly_analysis.ipynb`. To open the
notebook, install Jupyter if it is not already available:

``` powershell
python -m pip install jupyter
jupyter notebook notebooks/anomaly_analysis.ipynb
```

Run the notebook cells in order because later report-generation cells
use results created by earlier cells.

## 9. Output Files

  -------------------------------------------------------------------------
  File                                  Description
  ------------------------------------- -----------------------------------
  `processed_emails.csv`                Preprocessed email records

  `employee_features.csv`               Employee-level behavioural features

  `anomaly_results.csv`                 Isolation Forest anomaly labels and
                                        scores

  `anomaly_distribution.png`            Normal/anomaly distribution chart

  `anomaly_pie_chart.png`               Normal versus anomaly pie chart

  `top_10_anomalous_employees.csv`      Ten employees with the lowest
                                        Isolation Forest scores among
                                        flagged employees

  `model_comparison.csv`                Employee predictions from all three
                                        algorithms

  `model_summary.csv`                   Summary of model output counts

  `consensus_anomaly_employees.csv`     Employees flagged by all three
                                        algorithms

  `employee_anomaly_explanations.csv`   Preliminary behavioural indicators
                                        for consensus employees
  -------------------------------------------------------------------------

The explanation report compares selected behavioural features with
dataset-level averages. These indicators are descriptive and should not
be interpreted as causal explanations or proof of misconduct.

## 10. Integration with the Main Application

The ML module produces files that can be consumed by the
InvestigateEnron backend or frontend.

Important integration outputs include:

-   `outputs/anomaly_results.csv`
-   `outputs/employee_features.csv`
-   `outputs/employee_anomaly_explanations.csv`
-   `models/anomaly_model.pkl`

The application can use these outputs to display employee communication
statistics, anomaly classifications, anomaly scores, and possible
behavioural indicators.

The saved model is a Scikit-learn pipeline containing the scaler and
Isolation Forest estimator. It can be loaded from the ML module
directory using:

``` python
import joblib

model = joblib.load("models/anomaly_model.pkl")
```

For new predictions, input data must contain the same ten features used
during training, in the same order and with compatible numeric
preprocessing:

1.  `total_emails`
2.  `after_hours_emails`
3.  `weekend_emails`
4.  `average_body_length`
5.  `average_recipients`
6.  `external_emails`
7.  `suspicious_keyword_count`
8.  `after_hours_percentage`
9.  `weekend_percentage`
10. `external_email_percentage`

The saved pipeline applies its fitted scaling and anomaly detection
steps. Feature extraction and input preparation must still follow the
same definitions used during training.

## 11. Limitations

-   The system uses unsupervised learning because verified anomaly
    labels are not available.
-   Anomaly detection does not prove fraudulent activity or misconduct.
-   The contamination and model parameters influence how many
    observations are classified as anomalies.
-   Employee features are based on mailbox records and are not
    exclusively limited to sent emails.
-   External email classification uses a simplified domain-based rule
    and requires further validation.
-   Keyword-based features are simple indicators and may not represent
    suspicious intent.
-   The preliminary behavioural explanations are descriptive
    comparisons, not formal model explanations.
-   Model comparison counts alone cannot establish model accuracy or
    identify which algorithm is objectively best.

## 12. Future Enhancements

-   Improve sender and recipient extraction.
-   Develop more accurate employee communication profiles.
-   Introduce temporal anomaly detection.
-   Incorporate graph-based email communication analysis.
-   Add more robust explainable machine learning techniques.
-   Integrate anomaly results with the main InvestigateEnron dashboard.
-   Evaluate the system using verified labels if they become available.

## 13. Conclusion

The InvestigateEnron AI/ML Anomaly Detection Module applies unsupervised
machine learning to employee email communication patterns.

By implementing and comparing Isolation Forest, Local Outlier Factor,
and One-Class SVM, the module identifies unusual behavioural patterns
that may warrant further investigation.

It generates structured employee-level features, anomaly results,
comparison reports, and visualizations for integration with the main
InvestigateEnron application. The results are investigative indicators
and must not be treated as confirmed fraud findings.

------------------------------------------------------------------------

**Project:** InvestigateEnron\
**Module:** AI/ML Development -- Anomaly Detection\
**Primary Algorithm:** Isolation Forest\
**Programming Language:** Python
