
import sqlite3

from services.email_service import get_database_path


def get_employee_details(employee_email):
    db_path = get_database_path()

    if not db_path:
        return {}

    with sqlite3.connect(db_path) as db:
        sent = db.execute(
            """
            SELECT COUNT(*) FROM emails
            WHERE instr(lower(sender), lower(?)) > 0
            """,
            (employee_email,)
        ).fetchone()[0]

        received = db.execute(
            """
            SELECT COUNT(*) FROM emails
            WHERE instr(lower(recipient), lower(?)) > 0
            """,
            (employee_email,)
        ).fetchone()[0]

    return {
        "employee": employee_email,
        "emails_sent": sent,
        "emails_received": received,
        "total_emails": sent + received
    }
