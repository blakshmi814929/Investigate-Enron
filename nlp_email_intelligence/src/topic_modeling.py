import numpy as np
import pandas as pd
from sklearn.decomposition import NMF
from sklearn.feature_extraction.text import TfidfVectorizer


def build_topic_label(top_keywords: list[str], topic_id: int) -> str:
    """Create a short, data-driven label from the topic's top keywords."""
    if not top_keywords:
        return f"Topic {topic_id}"
    preview = " / ".join(top_keywords[:3])
    return f"Topic {topic_id}: {preview}"


def run_topic_modeling(
    df: pd.DataFrame,
    vectorizer: TfidfVectorizer,
    tfidf_matrix,
    n_topics: int = 6,
    top_n_words: int = 8,
    top_n_emails: int = 3,
    random_state: int = 42,
) -> tuple[pd.DataFrame, pd.DataFrame]:
    """
    Fit NMF topic model on the TF-IDF matrix and return:
      - enriched_df: copy of df with `topic_id`, `topic_name`, `topic_score`
      - topic_summary_df: structured summary per topic for topic_analysis.csv
    """
    enriched_df = df.copy()

    if tfidf_matrix is None or len(df) == 0:
        enriched_df["topic_id"] = -1
        enriched_df["topic_name"] = "Unassigned"
        enriched_df["topic_score"] = 0.0
        return enriched_df, pd.DataFrame()

    # Ensure n_topics does not exceed available documents or features
    n_docs, n_feats = tfidf_matrix.shape
    actual_topics = max(1, min(n_topics, n_docs, n_feats))

    nmf_model = NMF(
        n_components=actual_topics,
        random_state=random_state,
        init="nndsvda",
        max_iter=300,
    )
    doc_topic_matrix = nmf_model.fit_transform(tfidf_matrix)
    feature_names = vectorizer.get_feature_names_out()

    # Assign each email to its highest-weighted topic
    dominant_topics = np.argmax(doc_topic_matrix, axis=1)
    dominant_scores = np.max(doc_topic_matrix, axis=1)

    topic_rows: list[dict] = []
    topic_name_map: dict[int, str] = {}

    for topic_id in range(actual_topics):
        # Top keywords for this topic
        topic_weights = nmf_model.components_[topic_id]
        top_word_idx = topic_weights.argsort()[::-1][:top_n_words]
        rep_keywords = [str(feature_names[i]) for i in top_word_idx]

        topic_name = build_topic_label(rep_keywords, topic_id)
        topic_name_map[topic_id] = topic_name

        # Emails assigned to this topic
        assigned_mask = dominant_topics == topic_id
        email_count = int(np.sum(assigned_mask))

        # Most representative emails (highest weight for this topic)
        topic_doc_scores = doc_topic_matrix[:, topic_id]
        top_doc_idx = topic_doc_scores.argsort()[::-1][:top_n_emails]
        rep_email_ids = [
            str(enriched_df.iloc[i]["email_id"])
            for i in top_doc_idx
            if topic_doc_scores[i] > 0
        ]

        topic_rows.append(
            {
                "topic_id": topic_id,
                "topic_name": topic_name,
                "representative_keywords": ", ".join(rep_keywords),
                "email_count": email_count,
                "representative_email_ids": ", ".join(rep_email_ids),
            }
        )

    enriched_df["topic_id"] = dominant_topics
    enriched_df["topic_name"] = [topic_name_map[t] for t in dominant_topics]
    enriched_df["topic_score"] = np.round(dominant_scores, 4)

    topic_summary_df = (
        pd.DataFrame(topic_rows)
        .sort_values(by="email_count", ascending=False)
        .reset_index(drop=True)
    )

    return enriched_df, topic_summary_df


if __name__ == "__main__":
    from keyword_extraction import extract_keywords_per_email
    from preprocessing import load_enron_sample, preprocess_emails

    sample_path = r"C:\Users\vijay\Downloads\processed_emails.csv"
    raw_df = load_enron_sample(sample_path, nrows=500)
    clean_df = preprocess_emails(raw_df)

    _, vectorizer, tfidf_matrix = extract_keywords_per_email(clean_df)
    _, topic_summary = run_topic_modeling(
        clean_df, vectorizer, tfidf_matrix, n_topics=6
    )

    print("\n--- DISCOVERED TOPICS ---")
    print(
        topic_summary[
            ["topic_id", "topic_name", "email_count", "representative_keywords"]
        ].to_string(index=False)
    )
