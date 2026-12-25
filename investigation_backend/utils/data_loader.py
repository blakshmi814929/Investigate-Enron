
import os
import pandas as pd
from email import policy
from email.parser import BytesParser

emails_df = None

CACHE_DIR = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "cache"
)

CACHE_FILE = os.path.join(CACHE_DIR, "enron_emails.pkl")


def load_dataset(maildir_path):
    global emails_df

    # Load cached dataset if available
    if os.path.exists(CACHE_FILE):
        try:
            print("Loading cached Enron dataset...")
            emails_df = pd.read_pickle(CACHE_FILE)
            print(f"Loaded {len(emails_df)} emails from cache.")
            return emails_df

        except Exception as e:
            print("Cache loading failed:", e)
            print("Rebuilding dataset...")

    print("Processing Enron emails. First run may take time...")

    records = []
    seen_ids = set()

    for employee in os.listdir(maildir_path):
        all_docs = os.path.join(
            maildir_path, employee, "all_documents"
        )

        if not os.path.isdir(all_docs):
            continue

        for root, _, files in os.walk(all_docs):
            for filename in files:
                file_path = os.path.join(root, filename)

                try:
                    with open(file_path, "rb") as f:
                        msg = BytesParser(
                            policy=policy.default
                        ).parse(f)

                    message_id = str(
                        msg.get("Message-ID", "")
                    ).strip()

                    if message_id and message_id in seen_ids:
                        continue

                    if message_id:
                        seen_ids.add(message_id)

                    body = ""

                    if msg.is_multipart():
                        part = msg.get_body(
                            preferencelist=("plain",)
                        )

                        if part:
                            body = part.get_content()
                    else:
                        body = msg.get_content()

                    records.append({
                        "message_id": message_id,
                        "date": str(msg.get("Date", "")),
                        "sender": str(msg.get("From", "")),
                        "recipient": str(msg.get("To", "")),
                        "subject": str(msg.get("Subject", "")),
                        "body": str(body)
                    })

                except Exception:
                    continue

    emails_df = pd.DataFrame(records)

    # Create cache directory
    os.makedirs(CACHE_DIR, exist_ok=True)

    # Save processed dataset
    emails_df.to_pickle(CACHE_FILE)

    print(f"Loaded {len(emails_df)} emails successfully.")
    print("Dataset cached successfully.")

    return emails_df


def get_dataset():
    return emails_df
