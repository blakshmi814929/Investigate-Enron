import re
from utils.data_loader import get_dataset


def get_employee_details(employee_email):
    emails = get_dataset()

    if emails is None:
        return {}

    pattern = (
        r'(?<![\w.+-])'
        + re.escape(employee_email)
        + r'(?![\w.-])'
    )

    sent = emails[
        emails["sender"].str.contains(
            pattern, case=False, na=False, regex=True
        )
    ]

    received = emails[
        emails["recipient"].str.contains(
            pattern, case=False, na=False, regex=True
        )
    ]

    return {
        "employee": employee_email,
        "emails_sent": len(sent),
        "emails_received": len(received),
        "total_emails": len(sent) + len(received)
    }