from flask import Blueprint
from services.network_analysis import analyze_network
from utils.response_formatter import success_response

network_bp = Blueprint("network", __name__)

@network_bp.route("/api/network", methods=["GET"])
def network():
    return success_response(analyze_network())