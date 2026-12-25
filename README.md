# Investigate Enron 🔍

An AI-powered email investigation system designed to analyze the Enron email dataset, identify suspicious communication patterns, and support investigative analysis.

## 📌 Project Overview

Investigate Enron aims to transform a large collection of emails into meaningful investigative insights using backend data processing, machine learning, natural language processing, and communication network analysis.

## 🎯 Key Features

- **Email Search:** Search emails using sender, recipient, and keywords.
- **Employee Statistics:** Analyze sent and received email counts.
- **Network Analysis:** Explore communication relationships between email addresses.
- **Anomaly Detection:** Identify potentially suspicious email patterns using machine learning.
- **NLP Intelligence:** Extract meaningful insights from email content.
- **Investigation Engine:** Combine analytical outputs to support investigations.

## 🛠️ Technologies Used

- Python
- Flask
- Pandas
- NumPy
- NetworkX
- Scikit-learn
- Flask-CORS

## 📂 Project Structure

```text
Investigate-Enron/
│
├── investigation_backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── API_DOCUMENTATION.md
│   │
│   ├── routes/
│   ├── services/
│   └── utils/
│
├── maildir/                 # Dataset (not included in GitHub)
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/blakshmi814929/Investigate-Enron.git
```

### 2. Navigate to the backend

```bash
cd Investigate-Enron/investigation_backend
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

### 4. Activate the environment

Windows:

```bash
venv\Scripts\activate
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Add the dataset

Download and extract the Enron email dataset into the main project directory, so that the `maildir` folder is alongside `investigation_backend`.

### 7. Run the backend

```bash
python app.py
```

Backend URL:

`http://127.0.0.1:5000`

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/emails` | Search and filter emails |
| GET | `/api/employees/<employee_email>` | Employee statistics |
| GET | `/api/network` | Communication network analysis |
| GET | `/api/anomalies` | Anomaly detection results |
| GET | `/api/investigations` | Combined investigation results |

For detailed API usage, see [API Documentation](investigation_backend/API_DOCUMENTATION.md).

## 📊 Dataset

The project uses the Enron Email Dataset.

The backend currently processes approximately 128,103 emails and caches the processed dataset to improve loading performance.

The original dataset and generated cache files are excluded from this repository due to their size.

## 🚧 Development Status

- Backend API development and initial testing: Completed.
- Email search and filtering: Completed.
- Employee statistics: Completed.
- Network analysis: Completed.
- Machine learning integration: Pending.
- NLP integration: Pending.
- Final system integration and testing: Pending.

## 👥 Team

Developed as a collaborative AI/ML Skill Lab project.

## 📜 License

To be decided.
