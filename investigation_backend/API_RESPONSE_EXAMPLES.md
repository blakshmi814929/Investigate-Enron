# Investigate Enron – API Response Examples

**Base URL:** `http://127.0.0.1:5000`

All API responses use JSON.

## 1. Health Check

**GET** `/api/health`

```json
{
  "status": "healthy",
  "project": "Investigate Enron"
}
```

## 2. Email Investigation

**GET** `/api/emails?page=1&per_page=2`

Response structure:

```json
{
  "status": "success",
  "message": "Success",
  "data": {
    "data": [
      {
        "sender": "1.11913372.-2@multexinvestornetwork.com",
        "recipient": "pallen@enron.com",
        "subject": "December 14, 2000 - Bear Stearns' predictions for telecom in Latin America",
        "date": "Wed, 13 Dec 2000 18:41:00 -0800",
        "message_id": "<29790972.1075855665306.JavaMail.evans@thyme>",
        "body_preview": "In today's Daily Update you'll find free reports..."
      }
    ],
    "page": 1,
    "per_page": 2,
    "total": 128103
  }
}
```

Available filters:
- `sender`
- `recipient`
- `keyword`
- `page`
- `per_page`

Example: `/api/emails?sender=kenneth.lay@enron.com`

## 3. Employee Investigation

**GET** `/api/employees/kenneth.lay@enron.com`

```json
{
  "status": "success",
  "message": "Success",
  "data": {
    "employee": "kenneth.lay@enron.com",
    "emails_sent": 1,
    "emails_received": 813,
    "total_emails": 814
  }
}
```

## 4. ML Anomaly Detection

**GET** `/api/anomalies`

Returns employee-level anomaly detection results.

Sample record:

```json
{
  "employee": "dasovich-j",
  "total_emails": 28234,
  "after_hours_emails": 7821,
  "weekend_emails": 1179,
  "average_body_length": 1779.995,
  "average_recipients": 10.149,
  "external_emails": 5899,
  "suspicious_keyword_count": 4881,
  "after_hours_percentage": 27.70,
  "weekend_percentage": 4.18,
  "external_email_percentage": 20.89,
  "anomaly_score": -0.21265,
  "anomaly_status": "Anomaly"
}
```

**Frontend suggestions:**
- Display employee and anomaly status.
- Use anomaly score for a numerical indicator or chart.
- Display behavioural features in a table or employee detail view.
- An anomaly indicates unusual behaviour, not proof of fraud.

## 5. NLP Email Intelligence

Available through **GET** `/api/investigations` under `data.nlp_insights`.

Sample record:

```json
{
  "email_id": "<12164684.1075840152346.JavaMail.evans@thyme>",
  "sender": "lafuze@enron.com",
  "recipient": "jeff.skilling@enron.com",
  "subject": "",
  "date": "Wed, 25 Apr 2001 16:44:00 -0700",
  "detected_topic": "Topic 0: meeting / time / i'm",
  "extracted_keywords": "bike, ride, event, miles, austin, route, person, finish",
  "relevance_score": 0.7,
  "risk_level": "High",
  "investigation_reason": "Concealment Or Destruction; Accounting Irregularities",
  "summary": "Jeff--nice to see you at the bike ride...",
  "relevant_excerpt": "...relevant email excerpt...",
  "named_entities": {
    "DATE": ["Saturday", "Monday"],
    "FIN_TERM": [],
    "MONEY": [],
    "ORG": ["National Multiple Sclerosis Society"],
    "PERSON": ["Jeff", "Jim Derrick"]
  }
}
```

**Frontend suggestions:**
- Display risk level and relevance score.
- Show extracted keywords and detected topic.
- Display named entities by category.
- Show investigation reason, summary and relevant excerpt.

## 6. Communication Network

**GET** `/api/network?page=1&per_page=2`

Sample edge:

```json
{
  "source": "phillip.allen@enron.com",
  "target": "keith.holst@enron.com",
  "weight": 50
}
```

Network metrics:

```json
{
  "total_email_addresses": 42945,
  "total_connections": 158133
}
```

Pagination structure:

```json
{
  "page": 1,
  "per_page": 2,
  "total_edges": 158133,
  "total_pages": 79067
}
```

**Frontend suggestions:**
- Use `nodes` for email-address nodes.
- Use `edges` for sender-recipient connections.
- Use `weight` to represent communication frequency.
- Use degree and betweenness centrality for network metrics.
- Use pagination when loading edges.

## 7. Combined Investigation

**GET** `/api/investigations`

Response structure:

```json
{
  "status": "success",
  "message": "Success",
  "data": {
    "anomalies": [],
    "nlp_insights": [],
    "network_analysis": {
      "metrics": {},
      "total_nodes": 42945,
      "total_edges": 158133
    },
    "message": "Investigation results require human review."
  }
}
```

The arrays above are placeholders illustrating the structure. Actual API responses contain the integrated records.

## Important Integration Notes

1. Use the `data` property when accessing the main API payload.
2. Email pagination is available.
3. Network edges are paginated; nodes and metrics are returned with the response.
4. ML output contains employee-level records.
5. NLP output currently contains 15 sample records.
6. Do not treat anomaly or NLP risk classifications as proof of fraud.
7. `127.0.0.1` is accessible only on the computer running Flask. It is not the remote API URL for another team member's laptop.

**Dataset processed by the backend:** 128,103 emails.

**Project:** Investigate Enron