# NLP Email Intelligence Test Cases

- **Module:** `nlp_email_intelligence`
- **Audited Outputs:** `email_analysis.csv` (2,000 × 13), `topic_analysis.csv` (8 × 5)

| ID | Test Area | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| NLP-01 | Text preprocessing & schema | Preserves `email_id`, `sender`, `recipient`, `subject`, `date` | 2,000 rows, 0 duplicate `email_id`s, date range Dec 1, 2000 – Oct 31, 2001 | Pass |
| NLP-02 | Keyword & NER extraction | Returns `extracted_keywords` and `named_entities` columns | Columns present and populated in `email_analysis.csv` | Pass |
| NLP-03 | Topic modelling | Produces coherent topics with counts and email IDs | 8 topics verified in `topic_analysis.csv` (`topic_id`, `topic_name`, `representative_keywords`, `email_count`, `representative_email_ids`) | Pass |
| NLP-04 | Missing-value resilience | Handles missing `recipient` / `subject` without crashing | 71 missing `recipient` and 26 missing `subject` records retained safely without corrupting `email_id` | Pass |
| NLP-05 | Manual context spot-check | Sample outputs match original email content | Pending spot-check against raw body text | Pending Live Integration |