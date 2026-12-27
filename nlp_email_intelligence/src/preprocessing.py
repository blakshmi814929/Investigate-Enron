import hashlib
import html
import re

import pandas as pd

# Map your processed_emails.csv columns -> standardized internal names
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

# Patterns commonly found in Enron email bodies
_HTML_TAG_RE = re.compile(r"<[^>]+>")
_URL_RE = re.compile(r"https?://\S+|www\.\S+")
_EMAIL_ADDR_RE = re.compile(r"\b[\w\.-]+@[\w\.-]+\.\w+\b")

# Enron forward divider line: "---------------------- Forwarded by ... ---------------------------"
_FORWARD_DIVIDER_RE = re.compile(
    r"-{5,}\s*Forwarded by.*?-{5,}", re.IGNORECASE | re.DOTALL
)

# Original message divider: "-----Original Message-----"
_ORIGINAL_MSG_RE = re.compile(r"-{3,}\s*Original Message\s*-{3,}", re.IGNORECASE)

# Embedded header lines that appear right after a forward/original divider
_EMBEDDED_HEADER_RE = re.compile(
    r"^(?:To|cc|bcc|Subject|From|Sent|Date)\s*:.*$",
    re.IGNORECASE | re.MULTILINE,
)

# Quoted reply lines starting with '>'
_QUOTED_LINE_RE = re.compile(r"^\s*>.*$", re.MULTILINE)

# Common Lotus Notes / Enron header stamp: "Richard Burchfield\n10/06/2000 06:59 AM"
_LOTUS_STAMP_RE = re.compile(
    r"^[A-Za-z .'-]+\n\d{2}/\d{2}/\d{4}\s+\d{2}:\d{2}\s*(?:AM|PM)\s*$",
    re.IGNORECASE | re.MULTILINE,
)

# Common trailing disclaimer / boilerplate
_DISCLAIMER_RE = re.compile(
    r"(?:This email is confidential|IMPORTANT NOTICE|The information contained in this).*",
    re.IGNORECASE | re.DOTALL,
)

# Normalize whitespace
_MULTISPACE_RE = re.compile(r"[ \t]+")
_MULTINEWLINE_RE = re.compile(r"\n{2,}")


def standardize_columns(df: pd.DataFrame) -> pd.DataFrame:
    """Rename raw dataset columns to a consistent schema."""
    rename_dict = {k: v for k, v in COLUMN_MAP.items() if k in df.columns}
    df = df.rename(columns=rename_dict).copy()

    # Fallback email_id if message_id is missing
    if "email_id" not in df.columns:
        df["email_id"] = [f"email_{i}" for i in range(len(df))]

    for col in ["sender", "recipient", "cc", "bcc", "subject", "date", "body"]:
        if col not in df.columns:
            df[col] = ""
        else:
            df[col] = df[col].fillna("").astype(str)

    return df


def strip_embedded_headers(text: str) -> str:
    """
    Remove Enron forward dividers and embedded To/cc/Subject header lines
    while preserving the actual message body inside forwarded emails.
    """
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
    """
    Clean a single Enron email body while preserving financial/business terms,
    numbers, dates, and meaningful context.
    """
    if not isinstance(text, str) or not text.strip():
        return ""

    # 1. Decode HTML entities and strip HTML tags
    cleaned = html.unescape(text)
    cleaned = _HTML_TAG_RE.sub(" ", cleaned)

    # 2. Remove legal/confidentiality disclaimers
    cleaned = _DISCLAIMER_RE.sub("", cleaned)

    # 3. Remove quoted reply lines ("> ...") if requested
    if remove_quotes:
        cleaned = _QUOTED_LINE_RE.sub("", cleaned)

    # 4. Strip Enron forwarded dividers / embedded metadata headers (keep body!)
    cleaned = strip_embedded_headers(cleaned)

    # 5. Optionally strip URLs / email addresses
    if remove_urls:
        cleaned = _URL_RE.sub(" ", cleaned)
    if remove_emails:
        cleaned = _EMAIL_ADDR_RE.sub(" ", cleaned)

    # 6. Normalize line breaks and whitespace
    cleaned = cleaned.replace("\r\n", "\n").replace("\r", "\n")
    cleaned = _MULTISPACE_RE.sub(" ", cleaned)
    cleaned = "\n".join(line.strip() for line in cleaned.split("\n"))
    cleaned = _MULTINEWLINE_RE.sub("\n", cleaned).strip()

    return cleaned


def _content_hash(text: str) -> str:
    """Hash normalized text to detect exact/near-duplicate forwarded emails."""
    normalized = re.sub(r"\W+", "", text.lower())
    return hashlib.md5(normalized.encode("utf-8")).hexdigest()


def preprocess_emails(
    df: pd.DataFrame,
    min_body_length: int = 20,
    deduplicate: bool = True,
) -> pd.DataFrame:
    """
    Full preprocessing pipeline for Enron email DataFrame.

    Returns a DataFrame with:
    - standardized metadata columns
    - `clean_body`: cleaned text preserving financial/business context
    - `combined_text`: subject + clean_body for downstream NLP
    """
    processed = standardize_columns(df)

    processed["clean_subject"] = processed["subject"].apply(
        lambda s: _MULTISPACE_RE.sub(" ", html.unescape(s)).strip()
    )
    processed["clean_body"] = processed["body"].apply(clean_email_body)

    # Drop empty or ultra-short bodies (e.g., blank messages or just "Thanks.")
    processed = processed[processed["clean_body"].str.len() >= min_body_length].copy()

    # Deduplicate by normalized body content (catches identical forwards like 100_ & 101_)
    if deduplicate and not processed.empty:
        processed["_body_hash"] = processed["clean_body"].apply(_content_hash)
        processed = processed.drop_duplicates(subset=["_body_hash"]).drop(
            columns=["_body_hash"]
        )

    processed["combined_text"] = (
        processed["clean_subject"].where(processed["clean_subject"] != "", "")
        + "\n"
        + processed["clean_body"]
    ).str.strip()

    processed = processed.reset_index(drop=True)
    return processed


def load_enron_sample(csv_path: str, nrows: int | None = 5000) -> pd.DataFrame:
    """
    Safely load a sample (or full set if nrows=None) from processed_emails.csv.
    """
    return pd.read_csv(csv_path, nrows=nrows, low_memory=False)


if __name__ == "__main__":
    # Quick local sanity test on the first 500 rows
    sample_path = r"C:\Users\vijay\Downloads\processed_emails.csv"
    raw_df = load_enron_sample(sample_path, nrows=500)
    clean_df = preprocess_emails(raw_df)
    print(f"Raw rows: {len(raw_df)} -> Cleaned & deduplicated rows: {len(clean_df)}")
    print("\n--- SAMPLE CLEANED EMAIL ---")
    print("ID:", clean_df.loc[0, "email_id"])
    print("Subject:", clean_df.loc[0, "clean_subject"])
    print("Clean body preview:\n", clean_df.loc[0, "clean_body"][:600])
