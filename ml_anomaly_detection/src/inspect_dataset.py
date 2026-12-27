
from pathlib import Path

MAILDIR = Path(
    r"E:\enron_mail_20150507.tar\enron_mail_20150507\maildir"
)

print("=" * 50)
print("INVESTIGATE ENRON - DATASET INSPECTION")
print("=" * 50)

if not MAILDIR.exists():
    print("Dataset not found!")
    raise SystemExit

# Get employee folders
employees = [
    folder for folder in MAILDIR.iterdir()
    if folder.is_dir()
]

print("\nTotal employee folders:", len(employees))

# Count email files
total_emails = 0

for employee in employees:
    for file in employee.rglob("*"):
        if file.is_file():
            total_emails += 1

print("Total email files:", total_emails)

# Display first 10 employees
print("\nFirst 10 employees:")

for employee in employees[:10]:
    print("-", employee.name)

# Find one actual email
sample_email = next(
    (file for file in MAILDIR.rglob("*") if file.is_file()),
    None
)

if sample_email:
    print("\nSample email location:")
    print(sample_email)

    print("\nSample email content:")
    print("-" * 50)

    with open(sample_email, "r", encoding="latin-1") as f:
        print(f.read(1500))

print("\nInspection completed!")
