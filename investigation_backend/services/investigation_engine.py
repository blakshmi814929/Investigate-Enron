
import json
from pathlib import Path

from services.ml_integration import get_anomaly_results
from services.nlp_integration import get_nlp_insights


SUMMARY_PATH = (
    Path(__file__).resolve().parents[1]
    / "data"
    / "network_summary.json"
)


def get_network_summary():
    if not SUMMARY_PATH.exists():
        return {
            "metrics": {},
            "total_nodes": 0,
            "total_edges": 0
        }

    with open(SUMMARY_PATH, "r", encoding="utf-8") as file:
        return json.load(file)


def run_investigation():
    network = get_network_summary()

    return {
        "anomalies": get_anomaly_results(),
        "nlp_insights": get_nlp_insights(),
        "network_analysis": network,
        "message": "Investigation results require human review."
    }
