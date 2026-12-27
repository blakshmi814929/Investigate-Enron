# Data Quality Report — Investigate Enron

- **Dataset Source:** CMU Enron Email Dataset (https://www.cs.cmu.edu/~enron/)
- **Scope Run:** 6-row smoke-test sample in Google Colab (full 1.7 GB CMU corpus not downloaded locally due to size and time limits)
- **Original Rows:** 6
- **Duplicates Removed:** 1
- **Rows After Cleaning:** 5
- **Invalid / Unparseable Dates (`NaT`):** 1
- **Empty Bodies:** 1
- **Unique Senders:** 5
- **Missing Values (Raw):** `cc`: 5, `subject`: 1, `body`: 1

## Preprocessing Decisions
- Standardized schema to `email_id`, `sender`, `recipient`, `cc`, `date`, `subject`, `body` plus `date_parsed`.
- Trimmed and lowercased email addresses; replaced missing addresses with `no_address@enron.com`.
- Parsed dates with `errors="coerce"` so malformed timestamps do not crash downstream scripts.
- Dropped exact duplicates on `(sender, recipient, subject, body)` while preserving `email_id`.
- Kept all names, financial terms, and transaction context intact.

## Visualisations
- `chart_senders.png` — Emails per Sender (Cleaned)
- `chart_missing.png` — Missing Values by Column (Raw)
- `chart_activity.png` — Email Activity Over Time
