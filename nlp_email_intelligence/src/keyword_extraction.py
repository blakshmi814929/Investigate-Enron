
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer


ENRON_STOPWORDS = [
    "enron", "ect", "hou", "ees", "com",
    "subject", "forwarded", "original",
    "message", "thanks", "thank", "please",
    "let", "know", "need", "like", "would",
    "could", "also", "get", "going", "think",
    "just", "said", "sent", "am", "pm",
    "cc", "bcc",
]


def extract_keywords_per_email(
    df: pd.DataFrame,
    text_column: str = "combined_text",
    top_n: int = 8,
    max_features: int = 5000,
) -> tuple[list[list[str]], TfidfVectorizer, object]:
    """
    Extract top TF-IDF keywords for every email.

    Returns:
        keywords_list: Keywords for each email.
        vectorizer: Fitted TF-IDF vectorizer.
        tfidf_matrix: Sparse TF-IDF matrix.
    """

    if text_column not in df.columns:
        raise ValueError(
            f"Missing required text column: {text_column}"
        )

    if top_n < 1 or max_features < 1:
        raise ValueError(
            "top_n and max_features must be positive."
        )

    texts = (
        df[text_column]
        .fillna("")
        .astype(str)
        .tolist()
    )

    if not texts:
        return [], TfidfVectorizer(), None

    vectorizer = TfidfVectorizer(
        lowercase=True,
        stop_words=list(
            set(ENRON_STOPWORDS).union(
                set(TfidfVectorizer(stop_words="english").get_stop_words())
            )
        ),
        ngram_range=(1, 2),
        max_features=max_features,
        min_df=2,
        max_df=0.85,
        token_pattern=r"(?u)\b[a-zA-Z][a-zA-Z0-9&'-]{1,}\b",
        dtype=np.float32
    )

    try:
        tfidf_matrix = vectorizer.fit_transform(texts)

    except ValueError as exc:
        if "empty vocabulary" not in str(exc).lower():
            raise

        raise ValueError(
            "TF-IDF could not build a vocabulary. "
            "Check the input email text."
        ) from exc

    feature_names = vectorizer.get_feature_names_out()

    keywords_list = []

    for row_idx in range(tfidf_matrix.shape[0]):

        row = tfidf_matrix.getrow(row_idx)

        if row.nnz == 0:
            keywords_list.append([])
            continue

        top_order = row.data.argsort()[::-1][:top_n]

        top_terms = [
            str(feature_names[row.indices[i]])
            for i in top_order
        ]

        keywords_list.append(top_terms)

    return keywords_list, vectorizer, tfidf_matrix
