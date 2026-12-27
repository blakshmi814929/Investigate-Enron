import numpy as np
import pandas as pd

REQUIRED_COLS = ["email_id", "sender", "recipient", "cc", "date", "subject", "body"]


def clean_emails(df: pd.DataFrame) -> pd.DataFrame:
    out = df.copy()
    for col in REQUIRED_COLS:
        if col not in out.columns:
            out[col] = np.nan

    out["sender"] = (
        out["sender"].fillna("no_address@enron.com").astype(str).str.strip().str.lower()
    )
    out["recipient"] = (
        out["recipient"].fillna("no_address@enron.com").astype(str).str.strip().str.lower()
    )
    out["cc"] = out["cc"].fillna("").astype(str).str.strip().str.lower()
    out["subject"] = out["subject"].fillna("").astype(str).str.strip()
    out["body"] = out["body"].fillna("").astype(str).str.strip()
    out["date_parsed"] = pd.to_datetime(out["date"], errors="coerce")

    # Preserve email_id; deduplicate on content/routing while keeping financial/body context
    dedup_cols = [c for c in ["sender", "recipient", "subject", "body"] if c in out.columns]
    return out.drop_duplicates(subset=dedup_cols).copy()
