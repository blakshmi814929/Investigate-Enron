import re

import pandas as pd
import spacy

TARGET_LABELS = {"PERSON", "ORG", "MONEY", "DATE"}

# Domain-specific financial/trading/accounting terms to capture alongside NER
FINANCIAL_TERM_RE = re.compile(
    r"\b("
    r"mark[- ]to[- ]market|off[- ]balance[- ]sheet|balance sheet|"
    r"special purpose entit(?:y|ies)|spe|ljm|raptor|chewco|"
    r"p&l|ebitda|cash flow|write[- ]?down|write[- ]?off|"
    r"swaps?|options?|hedg(?:e|ing)|volatility|skew|gamma|delta|"
    r"nymex|inside ferc|gas daily|sitara|tds|"
    r"physical position|financial position|valuation|audit|sec|ferc"
    r")\b",
    re.IGNORECASE,
)


def load_spacy_model(model_name: str = "en_core_web_sm"):
    """Load spaCy NER model with non-essential components disabled for speed."""
    return spacy.load(model_name, disable=["parser", "lemmatizer", "tagger"])


def extract_entities_from_text(text: str, nlp) -> dict[str, list[str]]:
    """Extract deduplicated named entities and financial terms from one email."""
    result: dict[str, list[str]] = {
        "PERSON": [],
        "ORG": [],
        "MONEY": [],
        "DATE": [],
        "FIN_TERM": [],
    }

    if not text or not text.strip():
        return result

    # Limit text length slightly so massive forwarded chains stay fast
    doc = nlp(text[:10000])

    seen: dict[str, set[str]] = {k: set() for k in result}
    for ent in doc.ents:
        if ent.label_ in TARGET_LABELS:
            cleaned = " ".join(ent.text.split())
            key = cleaned.lower()
            if len(cleaned) > 1 and key not in seen[ent.label_]:
                seen[ent.label_].add(key)
                result[ent.label_].append(cleaned)

    for match in FINANCIAL_TERM_RE.finditer(text[:10000]):
        term = " ".join(match.group(0).split())
        key = term.lower()
        if key not in seen["FIN_TERM"]:
            seen["FIN_TERM"].add(key)
            result["FIN_TERM"].append(term)

    return result


def extract_entities_batch(
    df: pd.DataFrame,
    text_column: str = "combined_text",
    model_name: str = "en_core_web_sm",
    batch_size: int = 64,
) -> list[dict[str, list[str]]]:
    """Run batched spaCy NER across a DataFrame of emails."""
    nlp = load_spacy_model(model_name)
    texts = df[text_column].fillna("").astype(str).str.slice(0, 10000).tolist()

    results: list[dict[str, list[str]]] = []
    for doc, raw_text in zip(nlp.pipe(texts, batch_size=batch_size), texts):
        entry: dict[str, list[str]] = {
            "PERSON": [],
            "ORG": [],
            "MONEY": [],
            "DATE": [],
            "FIN_TERM": [],
        }
        seen: dict[str, set[str]] = {k: set() for k in entry}

        for ent in doc.ents:
            if ent.label_ in TARGET_LABELS:
                cleaned = " ".join(ent.text.split())
                key = cleaned.lower()
                if len(cleaned) > 1 and key not in seen[ent.label_]:
                    seen[ent.label_].add(key)
                    entry[ent.label_].append(cleaned)

        for match in FINANCIAL_TERM_RE.finditer(raw_text):
            term = " ".join(match.group(0).split())
            key = term.lower()
            if key not in seen["FIN_TERM"]:
                seen["FIN_TERM"].add(key)
                entry["FIN_TERM"].append(term)

        results.append(entry)

    return results


if __name__ == "__main__":
    from preprocessing import load_enron_sample, preprocess_emails

    sample_path = r"C:\Users\vijay\Downloads\processed_emails.csv"
    raw_df = load_enron_sample(sample_path, nrows=500)
    clean_df = preprocess_emails(raw_df)

    entities = extract_entities_batch(clean_df)
    clean_df["named_entities"] = entities

    for i in range(3):
        print(f"\nEmail {i}: {clean_df.loc[i, 'clean_subject']}")
        print("  Entities:", clean_df.loc[i, "named_entities"])
