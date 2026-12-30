
import pandas as pd
import re
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parents[1]

INPUT_FILE = PROJECT_DIR / "outputs" / "processed_emails.csv"
OUTPUT_FILE = PROJECT_DIR / "outputs" / "employee_features.csv"


def extract_features():

    print("=" * 50)
    print("INVESTIGATE ENRON - FEATURE ENGINEERING")
    print("=" * 50)

    print("Loading processed emails...")

    df = pd.read_csv(INPUT_FILE, low_memory=False)

    # Handle missing values
    df = df.fillna("")

    # Convert date column
    df["parsed_date"] = pd.to_datetime(
        df["date"],
        errors="coerce",
        utc=True
    )

    # Extract hour
    df["hour"] = df["parsed_date"].dt.hour

    # After-hours email indicator
    df["after_hours"] = (
        ((df["hour"] < 8) | (df["hour"] >= 18))
        & df["parsed_date"].notna()
    ).astype(int)

    # Weekend indicator
    df["weekend"] = (
        (df["parsed_date"].dt.dayofweek >= 5)
        & df["parsed_date"].notna()
    ).astype(int)

    # Email body length
    df["body_length"] = df["body"].astype(str).str.len()

    # Subject length
    df["subject_length"] = df["subject"].astype(str).str.len()

    # Number of recipients
    def count_recipients(value):
        if not value:
            return 0

        return len([
            x for x in re.split(r"[,;]", str(value))
            if x.strip()
        ])

    df["recipient_count"] = df["to"].apply(count_recipients)

    # External email indicator
    def external_email(value):
        if not value or not str(value).strip():
            return 0

        recipients = [
            email.strip().lower()
            for email in str(value).split(",")
            if email.strip()
        ]

        return int(
            any(
                email.rsplit("@", 1)[-1] != "enron.com"
                for email in recipients
                if "@" in email
            )
        )

    df["external_recipient"] = df["to"].apply(external_email)

    # Suspicious keyword indicator
    keywords = [
        "confidential",
        "password",
        "secret",
        "urgent",
        "transfer",
        "delete",
        "personal"
    ]

    def suspicious_keyword(text):
        text = str(text).lower()

        return sum(
            1 for word in keywords if word in text
        )

    df["suspicious_keywords"] = (
        df["subject"].astype(str) + " " +
        df["body"].astype(str)
    ).apply(suspicious_keyword)

    print("Calculating employee-level features...")

    features = df.groupby("employee").agg(
        total_emails=("file_name", "count"),
        after_hours_emails=("after_hours", "sum"),
        weekend_emails=("weekend", "sum"),
        average_body_length=("body_length", "mean"),
        average_recipients=("recipient_count", "mean"),
        external_emails=("external_recipient", "sum"),
        suspicious_keyword_count=(
            "suspicious_keywords", "sum"
        )
    ).reset_index()

    features["after_hours_percentage"] = (
        features["after_hours_emails"] /
        features["total_emails"].clip(lower=1) * 100
    )

    features["weekend_percentage"] = (
        features["weekend_emails"] /
        features["total_emails"].clip(lower=1) * 100
    )

    features["external_email_percentage"] = (
        features["external_emails"] /
        features["total_emails"].clip(lower=1) * 100
    )

    features.to_csv(OUTPUT_FILE, index=False)

    print("\nFEATURE ENGINEERING COMPLETED!")

    print("Employees analyzed:", len(features))
    print("Output file:", OUTPUT_FILE)

    print("\nSample employee features:")
    print(features.head(10).to_string(index=False))


if __name__ == "__main__":
    extract_features()
