import re

import pandas as pd

# Multi-word contextual patterns grouped by investigation signal category.
# Higher weights reflect stronger investigative relevance when combined with
# financial/entity context (not proof of misconduct on their own).
RISK_PATTERNS: dict[str, tuple[float, list[re.Pattern]]] = {
    "concealment_or_destruction": (
        0.35,
        [
            re.compile(
                r"\b(delete|shred|destroy|purge|wipe)\s+(this|the|all)?\s*(email|file|document|record|note|draft|copy)",
                re.IGNORECASE,
            ),
            re.compile(
                r"\bkeep\s+(this|it)\s+(between us|quiet|confidential|off the record)\b",
                re.IGNORECASE,
            ),
            re.compile(
                r"\bdo\s+not\s+(forward|share|circulate|put\s+in\s+writing)\b",
                re.IGNORECASE,
            ),
            re.compile(r"\boff\s+the\s+record\b", re.IGNORECASE),
        ],
    ),
    "accounting_irregularities": (
        0.35,
        [
            re.compile(r"\boff[- ]balance[- ]sheet\b", re.IGNORECASE),
            re.compile(r"\bmark[- ]to[- ]market\b", re.IGNORECASE),
            re.compile(r"\bspecial\s+purpose\s+entit(?:y|ies)\b", re.IGNORECASE),
            re.compile(
                r"\b(hide|mask|shift|defer|bury|park)\s+(the\s+)?(loss|debt|liability|liabilities|exposure|cost)",
                re.IGNORECASE,
            ),
            re.compile(
                r"\b(restate|restatement|write[- ]?down|write[- ]?off)\b", re.IGNORECASE
            ),
            re.compile(
                r"\b(window\s+dressing|creative\s+accounting|round[- ]trip)\b",
                re.IGNORECASE,
            ),
        ],
    ),
    "unusual_transaction_pressure": (
        0.25,
        [
            re.compile(
                r"\b(urgent|asap|immediately|end\s+of\s+(day|quarter|month))\b.{0,40}\b(wire|transfer|approve|sign|close|book|move)\b",
                re.IGNORECASE,
            ),
            re.compile(
                r"\b(bypass|override|skip)\s+(the\s+)?(approval|review|audit|compliance|check)",
                re.IGNORECASE,
            ),
            re.compile(r"\bwithout\s+(approval|review|disclos|audit)", re.IGNORECASE),
            re.compile(r"\bback[- ]?dat(e|ed|ing)\b", re.IGNORECASE),
        ],
    ),
    "regulatory_or_legal_exposure": (
        0.20,
        [
            re.compile(
                r"\b(sec|ferc|doj|subpoena|investigation|whistleblower|audit\s+committee)\b",
                re.IGNORECASE,
            ),
            re.compile(
                r"\blegal\s+(risk|exposure|issue|liability|counsel)\b", re.IGNORECASE
            ),
            re.compile(
                r"\b(disclos(e|ure)|mislead(ing)?|inaccurat(e|ely))\b", re.IGNORECASE
            ),
        ],
    ),
}


def _extract_excerpt(text: str, match_span: tuple[int, int], window: int = 90) -> str:
    """Pull a readable snippet around a matched phrase so reviewers see context."""
    start = max(0, match_span[0] - window)
    end = min(len(text), match_span[1] + window)
    snippet = " ".join(text[start:end].split())
    if start > 0:
        snippet = "..." + snippet
    if end < len(text):
        snippet = snippet + "..."
    return snippet


def score_email_suspicion(
    text: str,
    entities: dict[str, list[str]] | None = None,
) -> dict:
    """
    Compute an explainable investigative relevance score (0.0 to 1.0)
    using contextual phrase patterns + supporting entity density.

    Note: A high score flags an email for human review — it is NOT proof of fraud.
    """
    if not text or not text.strip():
        return {
            "relevance_score": 0.0,
            "risk_level": "Low",
            "investigation_reason": "Empty or insufficient text.",
            "matched_signals": [],
            "relevant_excerpt": "",
        }

    score = 0.0
    matched_signals: list[str] = []
    reasons: list[str] = []
    excerpts: list[str] = []

    # 1. Contextual multi-word pattern matches
    for category, (weight, patterns) in RISK_PATTERNS.items():
        cat_hits = []
        for pattern in patterns:
            m = pattern.search(text)
            if m:
                cat_hits.append(m.group(0).strip())
                if len(excerpts) < 2:
                    excerpts.append(_extract_excerpt(text, m.span()))
        if cat_hits:
            score += weight
            label = category.replace("_", " ").title()
            matched_signals.append(category)
            reasons.append(f"{label} ({', '.join(dict.fromkeys(cat_hits))})")

    # 2. Contextual boost if financial/legal entities appear alongside risk signals
    entities = entities or {}
    money_count = len(entities.get("MONEY", []))
    fin_term_count = len(entities.get("FIN_TERM", []))
    org_count = len(entities.get("ORG", []))

    if matched_signals:
        if money_count > 0:
            score += 0.10
            reasons.append(f"Mentions monetary amounts ({money_count})")
        if fin_term_count >= 2:
            score += 0.10
            reasons.append(f"Contains multiple financial terms ({fin_term_count})")
        if org_count >= 2:
            score += 0.05
    else:
        # Mild baseline relevance for heavy financial/entity discussions even without red-flag phrases
        if fin_term_count >= 3 and (money_count >= 1 or org_count >= 2):
            score += 0.15
            reasons.append("Dense financial/trading terminology with multiple entities")

    score = round(min(score, 1.0), 3)

    if score >= 0.55:
        risk_level = "High"
    elif score >= 0.25:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    investigation_reason = (
        "; ".join(reasons) if reasons else "No contextual risk indicators detected."
    )

    return {
        "relevance_score": score,
        "risk_level": risk_level,
        "investigation_reason": investigation_reason,
        "matched_signals": matched_signals,
        "relevant_excerpt": " | ".join(excerpts) if excerpts else text[:180].strip(),
    }


def analyze_suspicious_language(
    df: pd.DataFrame,
    text_column: str = "combined_text",
    entities_column: str = "named_entities",
) -> pd.DataFrame:
    """Apply contextual suspicion scoring across an email DataFrame."""
    results = []
    for _, row in df.iterrows():
        text = str(row.get(text_column, "") or "")
        entities = row.get(entities_column) if entities_column in df.columns else None
        if not isinstance(entities, dict):
            entities = {}
        results.append(score_email_suspicion(text, entities))

    scores_df = pd.DataFrame(results, index=df.index)
    return pd.concat([df.copy(), scores_df], axis=1)


if __name__ == "__main__":
    test_emails = [
        "Hey, let's grab lunch on Tuesday and discuss the parking pass.",
        "Please delete this email after reading. We need to move the loss to an off-balance-sheet SPE before end of quarter.",
    ]
    for idx, body in enumerate(test_emails):
        res = score_email_suspicion(
            body, {"MONEY": ["$5M"], "FIN_TERM": ["off-balance-sheet", "SPE"]}
        )
        print(f"\nTest {idx}: score={res['relevance_score']} ({res['risk_level']})")
        print("  Reason:", res["investigation_reason"])
        print("  Excerpt:", res["relevant_excerpt"])
