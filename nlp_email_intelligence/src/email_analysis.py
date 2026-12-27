import json
from pathlib import Path

import pandas as pd
from entity_extraction import extract_entities_batch
from keyword_extraction import extract_keywords_per_email
from preprocessing import load_enron_sample, preprocess_emails
from suspicious_language import analyze_suspicious_language
from topic_modeling import run_topic_modeling


def make_short_summary(text: str, max_chars: int = 220) -> str:
    """Create a concise extractive preview preserving original meaning."""
    cleaned = " ".join(str(text or "").split())
    if len(cleaned) <= max_chars:
        return cleaned
    return cleaned[:max_chars].rsplit(" ", 1)[0] + "..."


def analyze_emails(
    email_data: pd.DataFrame,
    n_topics: int = 6,
    top_n_keywords: int = 8,
    min_body_length: int = 20,
) -> tuple[pd.DataFrame, pd.DataFrame]:
    """
    Main integration interface for Investigate Enron NLP Email Intelligence.

    Args:
        email_data: Raw Pandas DataFrame of Enron email records.
        n_topics: Number of NMF topics to discover.
        top_n_keywords: Top TF-IDF keywords to extract per email.
        min_body_length: Minimum cleaned body length to retain.

    Returns:
        (email_results_df, topic_summary_df)
    """
    # 1. Preprocess & deduplicate
    clean_df = preprocess_emails(
        email_data,
        min_body_length=min_body_length,
        deduplicate=True,
    )

    if clean_df.empty:
        return pd.DataFrame(), pd.DataFrame()

    # 2. Keyword extraction (TF-IDF)
    keywords, vectorizer, tfidf_matrix = extract_keywords_per_email(
        clean_df,
        text_column="combined_text",
        top_n=top_n_keywords,
    )
    clean_df["extracted_keywords"] = [", ".join(k) for k in keywords]

    # 3. Entity extraction (spaCy NER + financial terms)
    entities = extract_entities_batch(clean_df, text_column="combined_text")
    clean_df["named_entities"] = entities

    # 4. Topic modeling (NMF)
    clean_df, topic_summary_df = run_topic_modeling(
        clean_df,
        vectorizer=vectorizer,
        tfidf_matrix=tfidf_matrix,
        n_topics=n_topics,
    )

    # 5. Contextual suspicious language scoring
    analyzed_df = analyze_suspicious_language(
        clean_df,
        text_column="combined_text",
        entities_column="named_entities",
    )

    # 6. Build structured output schema
    analyzed_df["summary"] = analyzed_df["clean_body"].apply(make_short_summary)
    analyzed_df["detected_topic"] = analyzed_df["topic_name"]

    output_columns = [
        "email_id",
        "sender",
        "recipient",
        "subject",
        "date",
        "extracted_keywords",
        "named_entities",
        "detected_topic",
        "relevance_score",
        "risk_level",
        "investigation_reason",
        "relevant_excerpt",
        "summary",
    ]
    email_results_df = (
        analyzed_df[output_columns]
        .sort_values(by="relevance_score", ascending=False)
        .reset_index(drop=True)
    )

    return email_results_df, topic_summary_df


def save_outputs(
    email_results_df: pd.DataFrame,
    topic_summary_df: pd.DataFrame,
    output_dir: str | Path,
    sample_json_count: int = 10,
) -> None:
    """Save CSV and sample JSON outputs for team integration."""
    out_path = Path(output_dir)
    out_path.mkdir(parents=True, exist_ok=True)

    # Convert dict column to JSON string for clean CSV export
    csv_df = email_results_df.copy()
    csv_df["named_entities"] = csv_df["named_entities"].apply(json.dumps)

    csv_df.to_csv(out_path / "email_analysis.csv", index=False)
    topic_summary_df.to_csv(out_path / "topic_analysis.csv", index=False)

    # Export top N most relevant emails as readable JSON for frontend/API testing
    top_records = email_results_df.head(sample_json_count).to_dict(orient="records")
    with open(out_path / "sample_results.json", "w", encoding="utf-8") as f:
        json.dump(top_records, f, indent=2, ensure_ascii=False)

    print(f"Saved outputs to: {out_path.resolve()}")


if __name__ == "__main__":
    sample_path = r"C:\Users\vijay\Downloads\processed_emails.csv"
    raw_df = load_enron_sample(sample_path, nrows=1000)

    print(f"Loaded {len(raw_df)} raw emails. Running NLP pipeline...")
    results_df, topics_df = analyze_emails(raw_df, n_topics=6)

    outputs_folder = Path(__file__).resolve().parent.parent / "outputs"
    save_outputs(results_df, topics_df, outputs_folder, sample_json_count=10)

    print(f"\nProcessed emails: {len(results_df)}")
    print("\nRisk Level Distribution:")
    print(results_df["risk_level"].value_counts().to_string())

    print("\nTop 3 Flagged Emails:")
    for i in range(min(3, len(results_df))):
        row = results_df.iloc[i]
        print(
            f"\n[{row['risk_level']} | score={row['relevance_score']}] {row['subject']}"
        )
        print("  Topic:", row["detected_topic"])
        print("  Reason:", row["investigation_reason"])
