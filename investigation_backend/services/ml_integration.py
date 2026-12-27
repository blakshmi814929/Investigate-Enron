
import pandas as pd
from pathlib import Path


def get_anomaly_results(limit=None):
    """
    Load Member 1's employee-level anomaly detection results.
    """

    results_path = (
        Path(__file__).resolve().parents[2]
        / "ml_anomaly_detection"
        / "outputs"
        / "anomaly_results.csv"
    )

    if not results_path.exists():
        return []

    df = pd.read_csv(results_path)

    # Handle missing values for JSON compatibility
    df = df.astype(object).where(pd.notna(df), None)

    if limit is not None:
        df = df.head(limit)

    return df.to_dict(orient="records")
