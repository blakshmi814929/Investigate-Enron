
from flask import jsonify


def success_response(data, message="Success"):
    return jsonify({
        "status": "success",
        "message": message,
        "data": data
    })


def error_response(message, status_code=400):
    response = jsonify({
        "status": "error",
        "message": message,
        "data": None
    })
    return response, status_code
