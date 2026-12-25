from flask import Blueprint, request
from services.employee_service import get_employee_details
from utils.response_formatter import success_response

employee_bp = Blueprint("employee", __name__)


@employee_bp.route("/api/employees/<path:employee_email>", methods=["GET"])
def employee_details(employee_email):
    result = get_employee_details(employee_email)
    return success_response(result)