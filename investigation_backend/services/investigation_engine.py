from services.ml_integration import get_anomaly_results
from services.nlp_integration import get_nlp_insights
from services.network_analysis import analyze_network


def run_investigation():
    return {
        "anomalies": get_anomaly_results(),
        "nlp_insights": get_nlp_insights(),
        "network_analysis": analyze_network(),
        "message": "Investigation results require human review."
    }