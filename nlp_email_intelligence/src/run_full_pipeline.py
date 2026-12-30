
import csv
import json
import shutil
import sqlite3
from pathlib import Path

import pandas as pd
from sklearn.decomposition import MiniBatchNMF

from entity_extraction import (
    FINANCIAL_TERM_RE,
    TARGET_LABELS,
    load_spacy_model,
)
from keyword_extraction import extract_keywords_per_email
from preprocessing import preprocess_emails
from suspicious_language import score_email_suspicion


PROJECT_ROOT = Path(__file__).resolve().parents[2]

CSV_PATH = (
    PROJECT_ROOT
    / "ml_anomaly_detection"
    / "outputs"
    / "processed_emails.csv"
)

OUTPUT_DIR = Path(__file__).resolve().parent.parent / "outputs"

CHUNK_SIZE = 1000
TRAINING_SAMPLE_SIZE = 10000
MAX_NER_EMAILS = 5000
MAX_TEXT_LENGTH = 10000

OUTPUT_COLUMNS = [
    "email_id",
    "sender",
    "recipient",
    "subject",
    "date",
    "extracted_keywords",
    "named_entities",
    "ner_processed",
    "detected_topic",
    "relevance_score",
    "risk_level",
    "investigation_reason",
    "relevant_excerpt",
    "summary",
]


def make_short_summary(text, max_chars=220):
    cleaned = " ".join(str(text or "").split())

    if len(cleaned) <= max_chars:
        return cleaned

    return cleaned[:max_chars].rsplit(" ", 1)[0] + "..."


def extract_chunk_keywords(matrix, vectorizer, top_n=8):
    """Extract keywords from an already fitted TF-IDF vectorizer."""

    feature_names = vectorizer.get_feature_names_out()
    results = []

    for row_index in range(matrix.shape[0]):
        row = matrix.getrow(row_index)

        if row.nnz == 0:
            results.append("")
            continue

        order = row.data.argsort()[::-1][:top_n]

        words = [
            str(feature_names[row.indices[i]])
            for i in order
        ]

        results.append(", ".join(words))

    return results


def build_topic_names(model, vectorizer):
    """Create readable topic labels from learned NMF components."""

    feature_names = vectorizer.get_feature_names_out()
    names = {}

    for topic_id, weights in enumerate(model.components_):
        indices = weights.argsort()[::-1][:8]

        keywords = [
            str(feature_names[i])
            for i in indices
        ]

        names[topic_id] = (
            f"Topic {topic_id}: " + " / ".join(keywords[:3])
        )

    return names


def initialize_database(db_path):
    connection = sqlite3.connect(db_path)

    connection.execute(
        """
        CREATE TABLE records (
            row_id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic_id INTEGER NOT NULL,
            score REAL NOT NULL,
            data TEXT NOT NULL
        )
        """
    )

    connection.execute(
        "CREATE INDEX idx_records_score ON records(score)"
    )

    connection.commit()

    return connection


def extract_entities_from_docs(texts, nlp):
    """Extract spaCy entities and financial terms from a batch."""

    results = []

    limited_texts = [
        str(text or "")[:MAX_TEXT_LENGTH]
        for text in texts
    ]

    for doc, raw_text in zip(
        nlp.pipe(limited_texts, batch_size=32),
        limited_texts,
    ):
        entry = {
            "PERSON": [],
            "ORG": [],
            "MONEY": [],
            "DATE": [],
            "FIN_TERM": [],
        }

        seen = {key: set() for key in entry}

        for entity in doc.ents:

            if entity.label_ not in TARGET_LABELS:
                continue

            cleaned = " ".join(entity.text.split())
            key = cleaned.lower()

            if len(cleaned) > 1 and key not in seen[entity.label_]:
                seen[entity.label_].add(key)
                entry[entity.label_].append(cleaned)

        for match in FINANCIAL_TERM_RE.finditer(raw_text):

            term = " ".join(match.group(0).split())
            key = term.lower()

            if key not in seen["FIN_TERM"]:
                seen["FIN_TERM"].add(key)
                entry["FIN_TERM"].append(term)

        results.append(entry)

    return results


def run_full_enron_pipeline(
    csv_path=CSV_PATH,
    output_dir=OUTPUT_DIR,
    n_topics=8,
    max_ner_emails=MAX_NER_EMAILS,
    chunk_size=CHUNK_SIZE,
    training_sample_size=TRAINING_SAMPLE_SIZE,
):
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    working_dir = output_dir / "_chunked_working"
    working_dir.mkdir(parents=True, exist_ok=True)

    clean_path = working_dir / "clean_emails.csv"
    database_path = working_dir / "pipeline.sqlite"

    if clean_path.exists():
        clean_path.unlink()

    if database_path.exists():
        database_path.unlink()

    seen_hashes = set()

    # --------------------------------------------------
    # PASS 1: Chunked preprocessing and global deduplication
    # --------------------------------------------------

    print("PASS 1/5: Chunked preprocessing...")

    total_raw = 0
    total_clean = 0
    first_chunk = True

    for raw_chunk in pd.read_csv(
        csv_path,
        chunksize=chunk_size,
        low_memory=False,
    ):

        total_raw += len(raw_chunk)

        clean_chunk = preprocess_emails(
            raw_chunk,
            min_body_length=20,
            deduplicate=True,
            seen_hashes=seen_hashes,
        )

        if not clean_chunk.empty:

            clean_chunk.to_csv(
                clean_path,
                mode="w" if first_chunk else "a",
                header=first_chunk,
                index=False,
            )

            first_chunk = False
            total_clean += len(clean_chunk)

        print(
            f"    Processed {total_raw:,} raw rows; "
            f"retained {total_clean:,} unique emails."
        )

        del raw_chunk, clean_chunk

    if total_clean == 0:
        raise ValueError("No usable emails remain after preprocessing.")

    print(f"    Raw emails: {total_raw:,}")
    print(f"    Unique emails: {total_clean:,}")

    # --------------------------------------------------
    # PASS 2: Train TF-IDF and topic model on a sample
    # --------------------------------------------------

    print("\nPASS 2/5: Training sample-based topic model...")

    training_df = pd.read_csv(
        clean_path,
        nrows=training_sample_size,
        low_memory=False,
    )

    if training_df.empty:
        raise ValueError("Training sample is empty.")

    _, vectorizer, training_matrix = extract_keywords_per_email(
        training_df,
        text_column="combined_text",
        top_n=8,
        max_features=5000,
    )

    actual_topics = min(
        n_topics,
        training_matrix.shape[0],
        training_matrix.shape[1],
    )

    if actual_topics < 1:
        raise ValueError("Unable to create topics from training sample.")

    topic_model = MiniBatchNMF(
        n_components=actual_topics,
        random_state=42,
        init="nndsvda",
        batch_size=256,
        max_iter=200,
    )

    topic_model.fit(training_matrix)

    topic_names = build_topic_names(
        topic_model,
        vectorizer,
    )

    print(f"    Training emails: {len(training_df):,}")
    print(f"    Topics trained: {actual_topics}")

    del training_df, training_matrix

    # --------------------------------------------------
    # PASS 3: Chunked keyword extraction, topic assignment,
    #         and initial risk scoring
    # --------------------------------------------------

    print("\nPASS 3/5: Scoring all unique emails in chunks...")

    connection = initialize_database(database_path)

    processed_count = 0

    for clean_chunk in pd.read_csv(
        clean_path,
        chunksize=chunk_size,
        low_memory=False,
    ):

        matrix = vectorizer.transform(
            clean_chunk["combined_text"].fillna("").astype(str)
        )

        keywords = extract_chunk_keywords(
            matrix,
            vectorizer,
            top_n=8,
        )

        topic_matrix = topic_model.transform(matrix)

        dominant_topics = topic_matrix.argmax(axis=1)

        rows_to_insert = []

        for position, (_, row) in enumerate(clean_chunk.iterrows()):

            text = str(row["combined_text"] or "")

            topic_id = int(dominant_topics[position])
            topic_name = topic_names[topic_id]

            score_result = score_email_suspicion(
                text,
                {},
            )

            record = {
                "email_id": str(row["email_id"]),
                "sender": str(row["sender"]),
                "recipient": str(row["recipient"]),
                "subject": str(row["subject"]),
                "date": str(row["date"]),
                "extracted_keywords": keywords[position],
                "named_entities": {},
                "ner_processed": False,
                "detected_topic": topic_name,
                "relevance_score": score_result["relevance_score"],
                "risk_level": score_result["risk_level"],
                "investigation_reason": score_result[
                    "investigation_reason"
                ],
                "relevant_excerpt": score_result["relevant_excerpt"],
                "summary": make_short_summary(row["clean_body"]),
                "_combined_text": text,
            }

            rows_to_insert.append(
                (
                    topic_id,
                    float(score_result["relevance_score"]),
                    json.dumps(record, ensure_ascii=False),
                )
            )

        connection.executemany(
            """
            INSERT INTO records(topic_id, score, data)
            VALUES (?, ?, ?)
            """,
            rows_to_insert,
        )

        connection.commit()

        processed_count += len(clean_chunk)

        print(
            f"    Scored {processed_count:,}/{total_clean:,} emails."
        )

        del clean_chunk, matrix, topic_matrix, rows_to_insert

    # --------------------------------------------------
    # PASS 4: NER on globally highest-ranked emails
    # --------------------------------------------------

    ner_count = min(
        max(0, int(max_ner_emails)),
        total_clean,
    )

    print(
        f"\nPASS 4/5: Running NER on top "
        f"{ner_count:,} emails..."
    )

    if ner_count > 0:

        nlp = load_spacy_model()

        cursor = connection.execute(
            """
            SELECT row_id, data
            FROM records
            ORDER BY score DESC, row_id ASC
            LIMIT ?
            """,
            (ner_count,),
        )

        while True:

            candidates = cursor.fetchmany(64)

            if not candidates:
                break

            texts = [
                json.loads(data)["_combined_text"]
                for _, data in candidates
            ]

            entity_results = extract_entities_from_docs(
                texts,
                nlp,
            )

            updates = []

            for (row_id, data), entities in zip(
                candidates,
                entity_results,
            ):

                record = json.loads(data)

                result = score_email_suspicion(
                    record["_combined_text"],
                    entities,
                )

                record["named_entities"] = entities
                record["ner_processed"] = True

                record["relevance_score"] = result["relevance_score"]
                record["risk_level"] = result["risk_level"]
                record["investigation_reason"] = (
                    result["investigation_reason"]
                )
                record["relevant_excerpt"] = (
                    result["relevant_excerpt"]
                )

                updates.append(
                    (
                        float(result["relevance_score"]),
                        json.dumps(record, ensure_ascii=False),
                        row_id,
                    )
                )

            connection.executemany(
                """
                UPDATE records
                SET score = ?, data = ?
                WHERE row_id = ?
                """,
                updates,
            )

            connection.commit()

        del nlp

    # --------------------------------------------------
    # PASS 5: Export results without loading all rows
    # --------------------------------------------------

    print("\nPASS 5/5: Exporting results...")

    temporary_full = working_dir / "full_email_analysis.csv"
    temporary_top = working_dir / "email_analysis.csv"

    sample_records = []

    with open(
        temporary_full,
        "w",
        newline="",
        encoding="utf-8-sig",
    ) as full_file, open(
        temporary_top,
        "w",
        newline="",
        encoding="utf-8-sig",
    ) as top_file:

        full_writer = csv.DictWriter(
            full_file,
            fieldnames=OUTPUT_COLUMNS,
        )

        top_writer = csv.DictWriter(
            top_file,
            fieldnames=OUTPUT_COLUMNS,
        )

        full_writer.writeheader()
        top_writer.writeheader()

        cursor = connection.execute(
            """
            SELECT data
            FROM records
            ORDER BY score DESC, row_id ASC
            """
        )

        for index, (data,) in enumerate(cursor):

            record = json.loads(data)

            record.pop("_combined_text", None)

            if index < 15:
                sample_records.append(record.copy())

            csv_record = record.copy()

            csv_record["named_entities"] = json.dumps(
                record["named_entities"],
                ensure_ascii=False,
            )

            full_writer.writerow(csv_record)

            if index < 2000:
                top_writer.writerow(csv_record)

    temporary_full.replace(
        output_dir / "full_email_analysis.csv"
    )

    temporary_top.replace(
        output_dir / "email_analysis.csv"
    )

    with open(
        output_dir / "sample_results.json",
        "w",
        encoding="utf-8",
    ) as file:

        json.dump(
            sample_records,
            file,
            indent=2,
            ensure_ascii=False,
        )

    topic_rows = connection.execute(
        """
        SELECT topic_id, COUNT(*)
        FROM records
        GROUP BY topic_id
        ORDER BY COUNT(*) DESC
        """
    ).fetchall()

    topic_summary = pd.DataFrame(
        [
            {
                "topic_id": topic_id,
                "topic_name": topic_names[topic_id],
                "email_count": count,
            }
            for topic_id, count in topic_rows
        ]
    )

    topic_summary.to_csv(
        output_dir / "topic_analysis.csv",
        index=False,
    )

    risk_rows = connection.execute(
        """
        SELECT
            json_extract(data, '$.risk_level'),
            COUNT(*)
        FROM records
        GROUP BY json_extract(data, '$.risk_level')
        """
    ).fetchall()

    ner_processed = connection.execute(
        """
        SELECT COUNT(*)
        FROM records
        WHERE json_extract(data, '$.ner_processed') = 1
        """
    ).fetchone()[0]

    connection.close()

    print("\n--- CHUNKED NLP PIPELINE COMPLETE ---")
    print(f"Raw emails: {total_raw:,}")
    print(f"Unique emails: {total_clean:,}")
    print(f"NER enriched emails: {ner_processed:,}")

    print("\nRisk distribution:")

    for risk, count in risk_rows:
        print(f"    {risk}: {count:,}")

    print("\nTopic distribution:")
    print(
        topic_summary[
            ["topic_id", "topic_name", "email_count"]
        ].to_string(index=False)
    )

    print(f"\nOutputs saved to: {output_dir.resolve()}")

    # Remove intermediate working files only after successful export.
    shutil.rmtree(working_dir)


if __name__ == "__main__":
    run_full_enron_pipeline()
