
import numpy as np
import pandas as pd

from sklearn.decomposition import MiniBatchNMF
from sklearn.feature_extraction.text import TfidfVectorizer


def build_topic_label(
    top_keywords: list[str],
    topic_id: int,
) -> str:
    """Create a short, data-driven label from topic keywords."""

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

    enriched_df = df.copy()

    if tfidf_matrix is None or len(df) == 0:
        enriched_df["topic_id"] = -1
        enriched_df["topic_name"] = "Unassigned"
        enriched_df["topic_score"] = 0.0
        return enriched_df, pd.DataFrame()

    n_docs, n_feats = tfidf_matrix.shape

    if n_feats == 0:
        enriched_df["topic_id"] = -1
        enriched_df["topic_name"] = "Unassigned"
        enriched_df["topic_score"] = 0.0
        return enriched_df, pd.DataFrame()

    if n_topics < 1:
        raise ValueError("n_topics must be at least 1.")

    actual_topics = min(n_topics, n_docs, n_feats)

    # Memory-conscious mini-batch topic modelling.
    nmf_model = MiniBatchNMF(
        n_components=actual_topics,
        random_state=random_state,
        init="nndsvda",
        batch_size=256,
        max_iter=200,
    )

    nmf_model.fit(tfidf_matrix)

    # Transform documents in batches.
    doc_topic_matrix = np.zeros(
        (n_docs, actual_topics),
        dtype=np.float32,
    )

    batch_size = 512

    for start in range(0, n_docs, batch_size):
        end = min(start + batch_size, n_docs)

        doc_topic_matrix[start:end] = nmf_model.transform(
            tfidf_matrix[start:end]
        )

    feature_names = vectorizer.get_feature_names_out()

    dominant_topics = np.argmax(doc_topic_matrix, axis=1)
    dominant_scores = np.max(doc_topic_matrix, axis=1)

    topic_rows = []
    topic_name_map = {}

    for topic_id in range(actual_topics):

        # Extract the most important topic keywords.
        topic_weights = nmf_model.components_[topic_id]

        top_word_idx = topic_weights.argsort()[::-1][
            :top_n_words
        ]

        rep_keywords = [
            str(feature_names[i])
            for i in top_word_idx
        ]

        topic_name = build_topic_label(
            rep_keywords,
            topic_id,
        )

        topic_name_map[topic_id] = topic_name

        # Select only emails assigned to this topic.
        assigned_indices = np.flatnonzero(
            dominant_topics == topic_id
        )

        email_count = len(assigned_indices)

        assigned_scores = doc_topic_matrix[
            assigned_indices,
            topic_id,
        ]

        # Find the most representative assigned emails.
        top_positions = np.argsort(assigned_scores)[::-1][
            :top_n_emails
        ]

        top_doc_indices = assigned_indices[top_positions]

        rep_email_ids = [
            str(enriched_df.iloc[i]["email_id"])
            for i in top_doc_indices
            if doc_topic_matrix[i, topic_id] > 0
        ]

        topic_rows.append(
            {
                "topic_id": topic_id,
                "topic_name": topic_name,
                "representative_keywords": ", ".join(
                    rep_keywords
                ),
                "email_count": email_count,
                "representative_email_ids": ", ".join(
                    rep_email_ids
                ),
            }
        )

    enriched_df["topic_id"] = dominant_topics

    enriched_df["topic_name"] = [
        topic_name_map[t]
        for t in dominant_topics
    ]

    enriched_df["topic_score"] = np.round(
        dominant_scores,
        4,
    )

    topic_summary_df = (
        pd.DataFrame(topic_rows)
        .sort_values(
            by="email_count",
            ascending=False,
        )
        .reset_index(drop=True)
    )

    return enriched_df, topic_summary_df
