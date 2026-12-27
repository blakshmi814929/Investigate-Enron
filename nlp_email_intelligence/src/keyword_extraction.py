import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

# Extra email-specific stopwords that aren't in standard English lists
ENRON_STOPWORDS = [
    "enron",
    "ect",
    "hou",
    "ees",
    "com",
    "subject",
    "forwarded",
    "original",
    "message",
    "thanks",
    "thank",
    "please",
    "let",
    "know",
    "need",
    "like",
    "would",
    "could",
    "also",
    "get",
    "going",
    "think",
    "just",
    "said",
    "sent",
    "am",
    "pm",
    "cc",
    "bcc",
]


def extract_keywords_per_email(
    df: pd.DataFrame,
    text_column: str = "combined_text",
    top_n: int = 8,
    max_features: int = 5000,
) -> tuple[list[list[str]], TfidfVectorizer, object]:
    """
    Extract top TF-IDF unigrams and bigrams for each email.

    Returns:
        - keywords_list: list of top_n keyword strings per row
        - vectorizer: fitted TfidfVectorizer (reusable for topic modeling)
        - tfidf_matrix: sparse matrix of TF-IDF weights
    """
    texts = df[text_column].fillna("").astype(str).tolist()

    if not texts:
        return [], TfidfVectorizer(), None

    vectorizer = TfidfVectorizer(
        lowercase=True,
        stop_words="english",
        ngram_range=(1, 2),
        max_features=max_features,
        min_df=2,
        max_df=0.85,
        token_pattern=r"(?u)\b[a-zA-Z][a-zA-Z0-9&'-]{1,}\b",
    )

    # Combine scikit-learn's English stopwords with Enron-specific noise words
    base_stop = set(vectorizer.get_stop_words() or [])
    vectorizer.stop_words = list(base_stop.union(ENRON_STOPWORDS))

    tfidf_matrix = vectorizer.fit_transform(texts)
    feature_names = vectorizer.get_feature_names_out()

    keywords_list: list[list[str]] = []
    for row_idx in range(tfidf_matrix.shape[0]):
        row = tfidf_matrix.getrow(row_idx)
        if row.nnz == 0:
            keywords_list.append([])
            continue

        indices = row.indices
        data = row.data
        top_order = data.argsort()[::-1][:top_n]
        top_terms = [str(feature_names[indices[i]]) for i in top_order]
        keywords_list.append(top_terms)

    return keywords_list, vectorizer, tfidf_matrix


if __name__ == "__main__":
    from preprocessing import load_enron_sample, preprocess_emails

    sample_path = r"C:\Users\vijay\Downloads\processed_emails.csv"
    raw_df = load_enron_sample(sample_path, nrows=500)
    clean_df = preprocess_emails(raw_df)

    keywords, _, _ = extract_keywords_per_email(clean_df, top_n=8)
    clean_df["extracted_keywords"] = keywords

    for i in range(3):
        print(f"\nEmail {i}: {clean_df.loc[i, 'clean_subject']}")
        print("  Keywords:", clean_df.loc[i, "extracted_keywords"])
