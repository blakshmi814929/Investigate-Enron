import re
import pandas as pd

REQUIRED_COLS = ["email_id", "sender", "recipient", "cc", "date", "subject", "body"]
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def validate_cleaned_emails(df: pd.DataFrame) -> dict:
    missing_cols = [c for c in REQUIRED_COLS if c not in df.columns]

    invalid_senders = 0
    if "sender" in df.columns:
        invalid_senders = int(
            (~df["sender"].fillna("").astype(str).str.strip().str.match(EMAIL_REGEX)).sum()
        )

    invalid_recipients = 0
    if "recipient" in df.columns:
        invalid_recipients = int(
            (~df["recipient"].fillna("").astype(str).str.strip().str.match(EMAIL_REGEX)).sum()
        )

    empty_bodies = (
        int((df["body"].fillna("").astype(str).str.strip() == "").sum())
        if "body" in df.columns
        else -1
    )

    unparsed_dates = (
        int(pd.to_datetime(df["date"], errors="coerce").isna().sum())
        if "date" in df.columns
        else -1
    )

    duplicate_ids = (
        int(df["email_id"].duplicated().sum()) if "email_id" in df.columns else -1
    )

    return {
        "rows": int(len(df)),
        "missing_required_cols": missing_cols,
        "invalid_senders": invalid_senders,
        "invalid_recipients": invalid_recipients,
        "empty_bodies": empty_bodies,
        "unparsed_dates": unparsed_dates,
        "duplicate_email_ids": duplicate_ids,
    }
