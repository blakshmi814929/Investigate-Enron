
import os
import csv
from pathlib import Path
from email import policy
from email.parser import BytesParser

# Dataset location
MAILDIR = Path(
    r"E:\enron_mail_20150507.tar\enron_mail_20150507\maildir"
)

# Project folders
PROJECT_DIR = Path(__file__).resolve().parents[1]
OUTPUT_DIR = PROJECT_DIR / "outputs"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

OUTPUT_FILE = OUTPUT_DIR / "processed_emails.csv"


def extract_body(message):
    """Extract plain text from email."""

    body = ""

    try:
        if message.is_multipart():
            for part in message.walk():

                if part.get_content_type() == "text/plain":
                    if part.get_content_disposition() == "attachment":
                        continue

                    try:
                        body += part.get_content() + "\n"
                    except Exception:
                        continue
        else:
            if message.get_content_type() == "text/plain":
                body = message.get_content()

    except Exception:
        pass

    return str(body).strip()[:5000]


def preprocess_emails():

    print("=" * 55)
    print("INVESTIGATE ENRON - EMAIL PREPROCESSING")
    print("=" * 55)

    if not MAILDIR.exists():
        print("Dataset not found!")
        return

    total_emails = 0
    failed_emails = 0

    employee_folders = [
        folder for folder in MAILDIR.iterdir()
        if folder.is_dir()
    ]

    print("Employees found:", len(employee_folders))

    fields = [
        "employee",
        "folder",
        "file_name",
        "from",
        "to",
        "cc",
        "bcc",
        "subject",
        "date",
        "message_id",
        "body"
    ]

    with open(
        OUTPUT_FILE,
        "w",
        newline="",
        encoding="utf-8"
    ) as csvfile:

        writer = csv.DictWriter(
            csvfile,
            fieldnames=fields
        )

        writer.writeheader()

        for employee_folder in employee_folders:

            employee = employee_folder.name

            for root, dirs, files in os.walk(employee_folder):

                for filename in files:

                    file_path = Path(root) / filename

                    try:
                        with open(file_path, "rb") as email_file:

                            message = BytesParser(
                                policy=policy.default
                            ).parse(email_file)

                        email_data = {
                            "employee": employee,
                            "folder": str(
                                Path(root).relative_to(employee_folder)
                            ),
                            "file_name": filename,
                            "from": str(message.get("From", "")),
                            "to": str(message.get("To", "")),
                            "cc": str(message.get("Cc", "")),
                            "bcc": str(message.get("Bcc", "")),
                            "subject": str(message.get("Subject", "")),
                            "date": str(message.get("Date", "")),
                            "message_id": str(message.get("Message-ID", "")),
                            "body": extract_body(message)
                        }

                        writer.writerow(email_data)
                        total_emails += 1

                    except Exception:
                        failed_emails += 1

            print(
                f"Processed employee: {employee}"
            )

    print("\n" + "=" * 55)
    print("PREPROCESSING COMPLETED!")
    print("=" * 55)

    print("Successfully processed:", total_emails)
    print("Failed emails:", failed_emails)
    print("Output file:", OUTPUT_FILE)


if __name__ == "__main__":
    preprocess_emails()
