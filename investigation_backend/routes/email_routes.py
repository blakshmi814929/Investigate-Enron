
from flask import Blueprint, request
from services.email_service import search_emails
from utils.response_formatter import success_response

email_bp = Blueprint("email", __name__)


@email_bp.route("/api/emails", methods=["GET"])
def get_emails():
    sender = request.args.get("sender")
    recipient = request.args.get("recipient")
    keyword = request.args.get("keyword")

    page = max(request.args.get("page", 1, type=int), 1)

    per_page = request.args.get("per_page", 20, type=int)
    per_page = min(max(per_page, 1), 100)

    results = search_emails(
        sender=sender,
        recipient=recipient,
        keyword=keyword,
        page=page,
        per_page=per_page
    )

    return success_response(results)
