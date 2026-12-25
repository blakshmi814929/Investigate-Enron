from flask import Blueprint
from services.investigation_engine import run_investigation
from utils.response_formatter import success_response

investigation_bp = Blueprint("investigation", __name__)

@investigation_bp.route("/api/investigations", methods=["GET"])
def investigations():
    return success_response(run_investigation())