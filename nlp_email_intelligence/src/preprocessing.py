
import hashlib
import html
import re

import pandas as pd


COLUMN_MAP = {
    "message_id": "email_id",
    "from": "sender",
    "to": "recipient",
    "cc": "cc",
    "bcc": "bcc",
    "subject": "subject",
    "date": "date",
    "body": "body",
    "employee": "employee",
    "folder": "folder",
    "file_name": "file_name",
}

_HTML_TAG_RE = re.compile(r"<[^>]+>")
_URL_RE = re.compile(r"https?://\S+|www\.\S+")
_EMAIL_ADDR_RE = re.compile(r"\b[\w\.-]+@[\w\.-]+\.\w+\b")

_FORWARD_DIVIDER_RE = re.compile(
    r"-{5,}\s*Forwarded by.*?-{5,}",
    re.IGNORECASE | re.DOTALL,
)

_ORIGINAL_MSG_RE = re.compile(
    r"-{3,}\s*Original Message\s*-{3,}",
    re.IGNORECASE,
)

_EMBEDDED_HEADER_RE = re.compile(
    r"^(?:To|cc|bcc|Subject|From|Sent|Date)\s*:.*$",
    re.IGNORECASE | re.MULTILINE,
)

_QUOTED_LINE_RE = re.compile(r"^\s*>.*$", re.MULTILINE)

_LOTUS_STAMP_RE = re.compile(
    r"^[A-Za-z .'-]+\n\d{2}/\d{2}/\d{4}\s+\d{2}:\d{2}\s*(?:AM|PM)\s*$",
    re.IGNORECASE | re.MULTILINE,
)

_DISCLAIMER_RE = re.compile(
    r"(?:This email is confidential|IMPORTANT NOTICE|The information contained in this).*",
    re.IGNORECASE | re.DOTALL,
)

_MULTISPACE_RE = re.compile(r"[ \t]+")
_MULTINEWLINE_RE = re.compile(r"\n{2,}")


def standardize_columns(df: pd.DataFrame) -> pd.DataFrame:
    """Rename columns and ensure required email fields exist."""

    rename_dict = {
        key: value
        for key, value in COLUMN_MAP.items()
        if key in df.columns
    }

    processed = df.rename(columns=rename_dict).copy()

    if "email_id" not in processed.columns:
        processed["email_id"] = [
            f"email_{i}" for i in range(len(processed))
        ]

    for col in [
        "sender",
        "recipient",
        "cc",
        "bcc",
        "subject",
        "date",
        "body",
    ]:
        if col not in processed.columns:
            processed[col] = ""
        else:
            processed[col] = processed[col].fillna("").astype(str)

    return processed


def strip_embedded_headers(text: str) -> str:
    """Remove forwarded message headers while preserving message bodies."""

    text = _FORWARD_DIVIDER_RE.sub("\n", text)
    text = _ORIGINAL_MSG_RE.sub("\n", text)
    text = _LOTUS_STAMP_RE.sub("", text)
    text = _EMBEDDED_HEADER_RE.sub("", text)

    return text


def clean_email_body(
    text: str,
    remove_quotes: bool = True,
    remove_urls: bool = True,
    remove_emails: bool = False,
) -> str:
    """Clean an email body while retaining useful business context."""

    if not isinstance(text, str) or not text.strip():
        return ""

    cleaned = html.unescape(text)
    cleaned = _HTML_TAG_RE.sub(" ", cleaned)
    cleaned = _DISCLAIMER_RE.sub("", cleaned)

    if remove_quotes:
        cleaned = _QUOTED_LINE_RE.sub("", cleaned)

    cleaned = strip_embedded_headers(cleaned)

    if remove_urls:
        cleaned = _URL_RE.sub(" ", cleaned)

    if remove_emails:
        cleaned = _EMAIL_ADDR_RE.sub(" ", cleaned)

    cleaned = cleaned.replace("\r\n", "\n").replace("\r", "\n")
    cleaned = _MULTISPACE_RE.sub(" ", cleaned)
    cleaned = "\n".join(
        line.strip() for line in cleaned.split("\n")
    )
    cleaned = _MULTINEWLINE_RE.sub("\n", cleaned).strip()

    return cleaned


def _content_hash(text: str) -> str:
    """Create a stable hash of normalized email body content."""

    normalized = re.sub(r"\W+", "", text.lower())

    return hashlib.md5(
        normalized.encode("utf-8")
    ).hexdigest()



def preprocess_emails(
    df: pd.DataFrame,
    min_body_length: int = 20,
    deduplicate: bool = True,
    seen_hashes: set[str] | None = None,
) -> pd.DataFrame:
    """
    Preprocess one DataFrame or CSV chunk.
    Supports deduplication within and across chunks.
    """

    processed = standardize_columns(df)

    processed["clean_subject"] = processed["subject"].apply(
        lambda subject: _MULTISPACE_RE.sub(
            " ",
            html.unescape(subject),
        ).strip()
    )

    processed["clean_body"] = processed["body"].apply(
        clean_email_body
    )

    processed = processed[
        processed["clean_body"].str.len() >= min_body_length
    ].copy()

    if deduplicate and not processed.empty:

        hashes = processed["clean_body"].apply(_content_hash)

        if seen_hashes is None:
            keep_mask = ~hashes.duplicated(keep="first")
        else:
            keep_mask = (
                ~hashes.duplicated(keep="first")
                & ~hashes.isin(seen_hashes)
            )

            seen_hashes.update(
                hashes[keep_mask].tolist()
            )

        processed = processed.loc[keep_mask].copy()

    processed["combined_text"] = (
        processed["clean_subject"].where(
            processed["clean_subject"] != "",
            "",
        )
        + "\n"
        + processed["clean_body"]
    ).str.strip()

    return processed.reset_index(drop=True)


def load_enron_sample(
    csv_path: str,
    nrows: int | None = 5000,
) -> pd.DataFrame:
    """Load a limited sample or the full CSV."""

    return pd.read_csv(
        csv_path,
        nrows=nrows,
        low_memory=False,
    )


if __name__ == "__main__":

    from pathlib import Path

    project_root = Path(__file__).resolve().parents[2]

    sample_path = (
        project_root
        / "ml_anomaly_detection"
        / "outputs"
        / "processed_emails.csv"
    )

    raw_df = load_enron_sample(
        str(sample_path),
        nrows=500,
    )

    clean_df = preprocess_emails(raw_df)

    print(
        f"Raw rows: {len(raw_df)} -> "
        f"Cleaned rows: {len(clean_df)}"
    )

    if not clean_df.empty:
        print("\nSample email:")
        print("ID:", clean_df.loc[0, "email_id"])
        print("Subject:", clean_df.loc[0, "clean_subject"])
        print(
            "Body preview:",
            clean_df.loc[0, "clean_body"][:300],
        )
