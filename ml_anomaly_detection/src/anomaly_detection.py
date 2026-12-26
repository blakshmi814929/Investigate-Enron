
import pandas as pd
import joblib

from pathlib import Path
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

# Project paths
PROJECT_DIR = Path(__file__).resolve().parents[1]

INPUT_FILE = PROJECT_DIR / "outputs" / "employee_features.csv"
OUTPUT_FILE = PROJECT_DIR / "outputs" / "anomaly_results.csv"
MODEL_DIR = PROJECT_DIR / "models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)

MODEL_FILE = MODEL_DIR / "anomaly_model.pkl"

# Features used for anomaly detection
FEATURE_COLUMNS = [
    "total_emails",
    "after_hours_emails",
    "weekend_emails",
    "average_body_length",
    "average_recipients",
    "external_emails",
    "suspicious_keyword_count",
    "after_hours_percentage",
    "weekend_percentage",
    "external_email_percentage"
]


def detect_anomalies():

    print("=" * 55)
    print("INVESTIGATE ENRON - ANOMALY DETECTION")
    print("=" * 55)

    # Check input file
    if not INPUT_FILE.exists():
        print("Employee features file not found!")
        return

    print("Loading employee features...")

    df = pd.read_csv(INPUT_FILE)

    if len(df) < 2:
        print("Not enough employees to train the model.")
        return

    # Check required columns
    missing = [
        col for col in FEATURE_COLUMNS
        if col not in df.columns
    ]

    if missing:
        print("Missing columns:", missing)
        return

    # Prepare machine learning data
    X = df[FEATURE_COLUMNS].apply(
        pd.to_numeric, errors="coerce"
    )

    X = X.replace([float("inf"), float("-inf")], float("nan"))
    X = X.fillna(X.median()).fillna(0)

    # Build machine learning pipeline
    model = Pipeline([
        ("scaler", StandardScaler()),
        ("isolation_forest", IsolationForest(
            n_estimators=200,
            contamination=0.10,
            random_state=42
        ))
    ])

    print("Training Isolation Forest model...")

    model.fit(X)

    # Predict anomalies
    predictions = model.predict(X)

    # Get anomaly scores
    scores = model.decision_function(X)

    # Create results
    results = df.copy()

    results["anomaly_score"] = scores

    results["anomaly_status"] = [
        "Anomaly" if p == -1 else "Normal"
        for p in predictions
    ]

    # Lower scores indicate more unusual observations
    results = results.sort_values(
        by="anomaly_score",
        ascending=True
    )

    # Save results
    results.to_csv(OUTPUT_FILE, index=False)

    # Save trained model
    joblib.dump(model, MODEL_FILE)

    # Display summary
    anomaly_count = sum(predictions == -1)
    normal_count = sum(predictions == 1)

    print("\nMODEL TRAINING COMPLETED!")
    print("=" * 55)

    print("Total employees:", len(df))
    print("Normal employees:", normal_count)
    print("Anomalous employees:", anomaly_count)

    print("\nTop 10 unusual employee records:")

    print(
        results[
            ["employee", "anomaly_score", "anomaly_status"]
        ].head(10).to_string(index=False)
    )

    print("\nResults saved:", OUTPUT_FILE)
    print("Model saved:", MODEL_FILE)

    print("\nANOMALY DETECTION COMPLETED!")


if __name__ == "__main__":
    detect_anomalies()
