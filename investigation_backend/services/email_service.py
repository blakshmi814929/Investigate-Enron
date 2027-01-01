
import os
import sqlite3
import gzip
import shutil
import tempfile

from utils.email_cleaner import clean_email_body


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOCAL_DB = os.path.join(BASE_DIR, "data", "emails.db")
COMPRESSED_DB = os.path.join(BASE_DIR, "data", "emails.db.gz")
DEPLOY_DB = os.path.join(tempfile.gettempdir(), "investigate_enron_emails.db")


def get_database_path():
    if os.path.exists(LOCAL_DB):
        return LOCAL_DB

    if os.path.exists(DEPLOY_DB):
        return DEPLOY_DB

    if not os.path.exists(COMPRESSED_DB):
        return None

    with gzip.open(COMPRESSED_DB, "rb") as source:
        with open(DEPLOY_DB, "wb") as destination:
            shutil.copyfileobj(source, destination)

    return DEPLOY_DB


def search_emails(sender=None, recipient=None, keyword=None,
                  page=1, per_page=20):

    db_path = get_database_path()

    if not db_path:
        return {"data": [], "total": 0, "page": page}

    conditions = []
    params = []

    if sender:
        conditions.append("instr(lower(sender), lower(?)) > 0")
        params.append(sender)

    if recipient:
        conditions.append("instr(lower(recipient), lower(?)) > 0")
        params.append(recipient)

    if keyword:
        conditions.append(
            "(instr(lower(subject), lower(?)) > 0 "
            "OR instr(lower(body), lower(?)) > 0)"
        )
        params.extend([keyword, keyword])

    where_clause = (
        "WHERE " + " AND ".join(conditions)
        if conditions else ""
    )

    with sqlite3.connect(db_path) as db:
        db.row_factory = sqlite3.Row

        total = db.execute(
            f"SELECT COUNT(*) FROM emails {where_clause}",
            params
        ).fetchone()[0]

        offset = (page - 1) * per_page

        rows = db.execute(
            f"""
            SELECT message_id, date, sender, recipient, subject, body
            FROM emails
            {where_clause}
            LIMIT ? OFFSET ?
            """,
            params + [per_page, offset]
        ).fetchall()

    data = []

    for row in rows:
        email = dict(row)
        body = email.pop("body") or ""
        cleaned = clean_email_body(body)

        email["body_preview"] = (
            cleaned[:500] + ("..." if len(cleaned) > 500 else "")
        )

        data.append(email)

    return {
        "data": data,
        "total": total,
        "page": page,
        "per_page": per_page
    }
