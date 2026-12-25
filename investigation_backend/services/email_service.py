from utils.data_loader import get_dataset
from utils.email_cleaner import clean_email_body


def search_emails(sender=None, recipient=None, keyword=None,
                  page=1, per_page=20):

    emails = get_dataset()

    if emails is None:
        return {"data": [], "total": 0, "page": page}

    results = emails

    if sender:
        results = results[
            results["sender"].str.contains(
                sender, case=False, na=False, regex=False
            )
        ]

    if recipient:
        results = results[
            results["recipient"].str.contains(
                recipient, case=False, na=False, regex=False
            )
        ]

    if keyword:
        results = results[
            results["subject"].str.contains(
                keyword, case=False, na=False, regex=False
            )
            | results["body"].str.contains(
                keyword, case=False, na=False, regex=False
            )
        ]

    total = len(results)

    start = (page - 1) * per_page
    end = start + per_page

    data = results.iloc[start:end].copy()

    # Clean only the API preview, not the original dataset
    data["body_preview"] = data["body"].apply(
    lambda body: clean_email_body(body)[:500] + (
        "..." if len(clean_email_body(body)) > 500 else ""
    )
)

    # Keep the original body unchanged in the dataset
    data = data.drop(columns=["body"])

    return {
        "data": data.to_dict(orient="records"),
        "total": total,
        "page": page,
        "per_page": per_page
    }