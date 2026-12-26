
from flask import Blueprint, request
from services.network_analysis import analyze_network
from utils.response_formatter import success_response

network_bp = Blueprint("network", __name__)


@network_bp.route("/api/network", methods=["GET"])
def network():
    result = analyze_network()

    page = max(1, request.args.get("page", 1, type=int))
    per_page = request.args.get("per_page", 100, type=int)
    per_page = min(500, max(1, per_page))

    edges = result["edges"]
    total_edges = len(edges)

    start = (page - 1) * per_page
    end = start + per_page

    paginated_result = {
        "nodes": result["nodes"],
        "edges": edges[start:end],
        "metrics": result["metrics"],
        "pagination": {
            "page": page,
            "per_page": per_page,
            "total_edges": total_edges,
            "total_pages": (total_edges + per_page - 1) // per_page
        }
    }

    return success_response(paginated_result)
