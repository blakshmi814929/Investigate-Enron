
# Investigate Enron – Backend API Documentation

## 1. Project Overview

Investigate Enron is an email investigation system built using Python and Flask.

The backend processes the Enron email dataset and provides APIs for:
- Email searching and filtering
- Employee email statistics
- Email communication network analysis
- Anomaly detection integration
- NLP email intelligence integration
- Investigation orchestration

## 2. Technologies Used

- Python
- Flask
- Flask-CORS
- Pandas
- NetworkX
- Scikit-learn
- Enron Email Dataset

## 3. Base URL

http://127.0.0.1:5000

## 4. API Endpoints

### 4.1 Health Check

**GET** `/api/health`

Checks whether the backend is running.

### 4.2 Search Emails

**GET** `/api/emails`

Query parameters:
- `sender`: Filter by sender email or name.
- `recipient`: Filter by recipient email or name.
- `keyword`: Search in subject and email body.
- `page`: Page number (default: 1).
- `per_page`: Results per page (default: 20, maximum: 100).

Example:

`/api/emails?sender=kenneth.lay@enron.com&page=1&per_page=5`

### 4.3 Employee Statistics

**GET** `/api/employees/<employee_email>`

Returns:
- Employee email
- Emails sent
- Emails received
- Total emails

Example:

`/api/employees/kenneth.lay@enron.com`

### 4.4 Network Analysis

**GET** `/api/network`

Returns:
- Email addresses (nodes)
- Communication connections (edges)
- Top 20 degree centrality scores
- Top 20 betweenness centrality scores
- Total email addresses
- Total connections
- Edge pagination information

Query parameters:
- `page`: Edge page number (default: 1).
- `per_page`: Edges per page (default: 100, maximum: 500).

Example:

`/api/network?page=1&per_page=100`

All nodes and metrics are returned, while edges are paginated.

### 4.5 Anomaly Detection

**GET** `/api/anomalies`

Provides anomaly detection results.

Currently awaiting integration with Member 1's ML module.

### 4.6 Investigation Orchestration

**GET** `/api/investigations`

Combines:
- Anomaly detection results
- NLP email intelligence
- Network analysis summary

The response includes network metrics and node/edge counts instead of the complete network graph.

Currently awaiting ML and NLP module integration.

## 5. Response Format

Successful API responses follow this structure:

{
  "status": "success",
  "message": "Success",
  "data": {}
}

Email search results contain an additional nested data object with pagination information.

Network analysis responses include pagination information for edges.

## 6. Dataset Information

- Dataset: Enron Email Dataset
- Processed emails: 128,103
- Data loading: Pandas
- Cache format: Pickle (.pkl)

The processed dataset is cached to avoid repeatedly parsing the original email files.

## 7. Running the Backend

Activate the virtual environment and navigate to the backend directory.

Run:

`python app.py`

Backend address:

`http://127.0.0.1:5000`

## 8. Integration Status

| Component | Status |
|---|---|
| Dataset loading | Completed |
| Email search API | Completed |
| Employee statistics API | Completed |
| Network analysis API | Completed |
| Network edge pagination | Implemented |
| ML anomaly integration | Pending |
| NLP intelligence integration | Pending |
| Investigation orchestration | Structure completed; integrations pending |
