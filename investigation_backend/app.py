import os
from utils.data_loader import load_dataset
from flask import Flask, jsonify
from flask_cors import CORS

from routes.email_routes import email_bp
from routes.employee_routes import employee_bp
from routes.network_routes import network_bp
from routes.anomaly_routes import anomaly_bp
from routes.investigation_routes import investigation_bp

app = Flask(__name__)
CORS(app)
DATASET_PATH = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "maildir")
)

load_dataset(DATASET_PATH)

app.register_blueprint(email_bp)
app.register_blueprint(employee_bp)
app.register_blueprint(network_bp)
app.register_blueprint(anomaly_bp)
app.register_blueprint(investigation_bp)


@app.route("/")
def home():
    return jsonify({
        "project": "Investigate Enron",
        "message": "Investigation Backend is running!"
    })


@app.route("/api/health")
def health():
    return jsonify({
        "status": "healthy",
        "project": "Investigate Enron"
    })


if __name__ == "__main__":
    app.run(debug=True, use_reloader=False)