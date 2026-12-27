import json
from pathlib import Path

import pandas as pd
from entity_extraction import extract_entities_batch
from keyword_extraction import extract_keywords_per_email
from preprocessing import preprocess_emails
from suspicious_language import analyze_suspicious_language
from topic_modeling import run_topic_modeling

CSV_PATH = r"C:\Users\vijay\Downloads\processed_emails.csv"
OUTPUT_DIR = Path(__file__).resolve().parent.parent / "outputs"
MAX_NER_EMAILS = 5000  # Runs spaCy NER on the top N most relevant emails


def make_short_summary(text: str, max_chars: int = 220) -> str:
    cleaned = " ".join(str(text or "").split())
    if len(cleaned) <= max_chars:
        return cleaned
    return cleaned[:max_chars].rsplit(" ", 1)[0] + "..."


def run_full_enron_pipeline(
    csv_path: str = CSV_PATH,
    output_dir: Path = OUTPUT_DIR,
    n_topics: int = 8,
    max_ner_emails: int = MAX_NER_EMAILS,
) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)

    print("1/5 Loading full dataset...")
    raw_df = pd.read_csv(csv_path, low_memory=False)
    print(f"    Loaded {len(raw_df):,} raw emails.")

    print("2/5 Preprocessing & deduplicating...")
    clean_df = preprocess_emails(raw_df, min_body_length=20, deduplicate=True)
    del raw_df  # Free RAM immediately
    print(f"    Unique non-empty emails: {len(clean_df):,}")

    print("3/5 Extracting TF-IDF keywords & fitting NMF topic model on ALL emails...")
    keywords, vectorizer, tfidf_matrix = extract_keywords_per_email(
        clean_df, text_column="combined_text", top_n=8, max_features=8000
    )
    clean_df["extracted_keywords"] = [", ".join(k) for k in keywords]

    clean_df, topic_summary_df = run_topic_modeling(
        clean_df,
        vectorizer=vectorizer,
        tfidf_matrix=tfidf_matrix,
        n_topics=n_topics,
    )
    del tfidf_matrix  # Free sparse matrix RAM

    print("4/5 Scoring contextual suspicious language on ALL emails...")
    analyzed_df = analyze_suspicious_language(
        clean_df, text_column="combined_text", entities_column="named_entities"
    )
    analyzed_df["summary"] = analyzed_df["clean_body"].apply(make_short_summary)
    analyzed_df["detected_topic"] = analyzed_df["topic_name"]

    # Sort highest risk first
    analyzed_df = analyzed_df.sort_values(
        by="relevance_score", ascending=False
    ).reset_index(drop=True)

    print(
        f"5/5 Running spaCy NER on top {min(max_ner_emails, len(analyzed_df)):,} "
        "most relevant emails..."
    )
    top_slice = analyzed_df.head(max_ner_emails)
    top_entities = extract_entities_batch(
        top_slice, text_column="combined_text", batch_size=128
    )

    analyzed_df["named_entities"] = [{} for _ in range(len(analyzed_df))]
    for idx, ent_dict in enumerate(top_entities):
        analyzed_df.at[idx, "named_entities"] = ent_dict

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
    final_df = analyzed_df[output_columns]

    # Save topic summary
    topic_summary_df.to_csv(output_dir / "topic_analysis.csv", index=False)

    # Save top 2000 enriched results for GitHub/UI integration (keeps file small)
    top_csv_df = final_df.head(2000).copy()
    top_csv_df["named_entities"] = top_csv_df["named_entities"].apply(json.dumps)
    top_csv_df.to_csv(output_dir / "email_analysis.csv", index=False)

    # Save full scored dataset locally (add to .gitignore before pushing!)
    full_csv_df = final_df.copy()
    full_csv_df["named_entities"] = full_csv_df["named_entities"].apply(json.dumps)
    full_csv_df.to_csv(output_dir / "full_email_analysis.csv", index=False)

    # Save sample JSON (top 15 flagged emails)
    sample_records = final_df.head(15).to_dict(orient="records")
    with open(output_dir / "sample_results.json", "w", encoding="utf-8") as f:
        json.dump(sample_records, f, indent=2, ensure_ascii=False)

    print("\n--- FULL DATASET RUN COMPLETE ---")
    print(f"Total unique emails analyzed: {len(final_df):,}")
    print("\nRisk Level Distribution:")
    print(final_df["risk_level"].value_counts().to_string())
    print("\nTop Discovered Topics:")
    print(
        topic_summary_df[["topic_id", "topic_name", "email_count"]].to_string(
            index=False
        )
    )
    print(f"\nOutputs saved to: {output_dir.resolve()}")


if __name__ == "__main__":
    run_full_enron_pipeline()
