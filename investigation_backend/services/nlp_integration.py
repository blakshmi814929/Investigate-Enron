import json
from pathlib import Path


def get_nlp_insights(limit: int | None = None):
    """
    Load Member 2's NLP email intelligence output from sample_results.json.
    """
    results_path = (
        Path(__file__).resolve().parents[2]
        / "nlp_email_intelligence"
        / "outputs"
        / "sample_results.json"
    )

    if not results_path.exists():
        return []

    with open(results_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    return data[:limit] if limit is not None else data
