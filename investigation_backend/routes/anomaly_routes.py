from flask import Blueprint
from services.ml_integration import get_anomaly_results
from utils.response_formatter import success_response

anomaly_bp = Blueprint("anomaly", __name__)

@anomaly_bp.route("/api/anomalies", methods=["GET"])
def anomalies():
    return success_response(get_anomaly_results())