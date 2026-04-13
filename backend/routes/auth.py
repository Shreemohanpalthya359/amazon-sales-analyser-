from flask import Blueprint, jsonify, request
from flask_jwt_extended import create_access_token
import os

auth_bp = Blueprint('auth', __name__)

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123")


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username', '')
    password = data.get('password', '')

    if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
        token = create_access_token(identity=username)
        return jsonify({
            "access_token": token,
            "username": username,
            "role": "admin"
        })
    return jsonify({"error": "Invalid credentials"}), 401


@auth_bp.route('/verify', methods=['GET'])
def verify():
    from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
    try:
        verify_jwt_in_request()
        identity = get_jwt_identity()
        return jsonify({"valid": True, "username": identity})
    except Exception:
        return jsonify({"valid": False}), 401
