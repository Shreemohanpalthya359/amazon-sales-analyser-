from flask import Blueprint, jsonify, request, Response
import sqlite3
import pandas as pd
import csv
import io

from services.analytics import (
    get_total_revenue,
    get_monthly_sales,
    get_top_products,
    get_top_customers,
    get_all_products,
    get_all_customers,
    get_export_data,
    get_categories,
    get_forecast,
    get_insights,
    get_orders_history,
    get_daily_revenue,
    get_category_detail,
    get_summary_stats,
    get_anomalies,
    get_price_elasticity,
    get_aov_trends,
    get_cross_regional_matrix,
    get_pareto_revenue,
    get_basket_distribution,
    get_day_of_week_velocity,
)

api_bp = Blueprint('api', __name__)

DATABASE = "database.db"


# -----------------------------
# Shared filter extractor
# -----------------------------
def get_filters():
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    category = request.args.get('category')
    state = request.args.get('state')
    return start_date, end_date, category, state


# -----------------------------
# Database Connection (ONLY for /sales)
# -----------------------------
def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


# -----------------------------
# Home Route
# -----------------------------
@api_bp.route('/', methods=['GET'])
def home():
    return {"message": "API is running 🚀"}


# -----------------------------
# GET /sales (raw data, paginated)
# -----------------------------
@api_bp.route('/sales', methods=['GET'])
def get_sales():
    try:
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 100))
        offset = (page - 1) * limit
        conn = get_db_connection()
        df = pd.read_sql_query(f"SELECT * FROM sales LIMIT {limit} OFFSET {offset}", conn)
        conn.close()
        return jsonify(df.to_dict(orient='records'))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /revenue
# -----------------------------
@api_bp.route('/revenue', methods=['GET'])
def revenue():
    try:
        start, end, cat, state = get_filters()
        return jsonify(get_total_revenue(start, end, cat, state))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /monthly-sales
# -----------------------------
@api_bp.route('/monthly-sales', methods=['GET'])
def monthly_sales():
    try:
        start, end, cat, state = get_filters()
        return jsonify(get_monthly_sales(start, end, cat, state))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /top-products
# -----------------------------
@api_bp.route('/top-products', methods=['GET'])
def top_products():
    try:
        start, end, cat, state = get_filters()
        return jsonify(get_top_products(start_date=start, end_date=end, category=cat, state=state))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /top-customers
# -----------------------------
@api_bp.route('/top-customers', methods=['GET'])
def top_customers():
    try:
        start, end, cat, state = get_filters()
        return jsonify(get_top_customers(start_date=start, end_date=end, category=cat, state=state))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /products
# -----------------------------
@api_bp.route('/products', methods=['GET'])
def products():
    try:
        start, end, cat, state = get_filters()
        return jsonify(get_all_products(start, end, cat, state))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /customers
# -----------------------------
@api_bp.route('/customers', methods=['GET'])
def all_customers():
    try:
        start, end, cat, state = get_filters()
        return jsonify(get_all_customers(start, end, cat, state))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /categories
# -----------------------------
@api_bp.route('/categories', methods=['GET'])
def categories():
    try:
        return jsonify(get_categories())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /states
# -----------------------------
@api_bp.route('/states', methods=['GET'])
def states():
    try:
        from services.analytics import load_data
        # Use UPPER() to collapse case variants (MAHARASHTRA + Maharashtra → one entry)
        df = load_data("""
            SELECT UPPER(customer_location) as state 
            FROM sales 
            WHERE customer_location IS NOT NULL AND customer_location != '' 
            GROUP BY UPPER(customer_location) 
            ORDER BY UPPER(customer_location)
        """)
        return jsonify([row["state"] for row in df.to_dict(orient="records")])
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /export (CSV download)
# -----------------------------
@api_bp.route('/export', methods=['GET'])
def export_csv():
    try:
        start, end, cat, state = get_filters()
        df = get_export_data(start, end, cat, state)

        output = io.StringIO()
        df.to_csv(output, index=False)
        output.seek(0)

        return Response(
            output.getvalue(),
            mimetype='text/csv',
            headers={"Content-Disposition": "attachment;filename=amazon_sales_export.csv"}
        )
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /forecast
# -----------------------------
@api_bp.route('/forecast', methods=['GET'])
def forecast():
    try:
        return jsonify(get_forecast())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /insights
# -----------------------------
@api_bp.route('/insights', methods=['GET'])
def insights():
    try:
        start, end, cat, state = get_filters()
        return jsonify(get_insights(start, end, cat, state))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /orders (drill-down by category or location)
# -----------------------------
@api_bp.route('/orders', methods=['GET'])
def orders():
    try:
        category = request.args.get('category')
        location = request.args.get('location')
        start, end, _ = get_filters()

        conditions = []
        params = []
        if category:
            conditions.append("category = ?")
            params.append(category)
        if location:
            conditions.append("customer_location = ?")
            params.append(location)
        if start:
            conditions.append("date >= ?")
            params.append(start)
        if end:
            conditions.append("date <= ?")
            params.append(end)

        where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
        conn = get_db_connection()
        df = pd.read_sql_query(
            f"SELECT order_id, date, category, quantity, total_amount, customer_location FROM sales {where} LIMIT 200",
            conn, params=params
        )
        conn.close()
        return jsonify(df.to_dict(orient='records'))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /orders-history (paginated)
# -----------------------------
@api_bp.route('/orders-history', methods=['GET'])
def orders_history():
    try:
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 50))
        search = request.args.get('search', '').strip() or None
        start, end, cat, state = get_filters()
        return jsonify(get_orders_history(page, limit, start, end, cat, search))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /daily-revenue
# -----------------------------
@api_bp.route('/daily-revenue', methods=['GET'])
def daily_revenue():
    try:
        start, end, cat, state = get_filters()
        return jsonify(get_daily_revenue(start, end, cat, state))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /category/<name>
# -----------------------------
@api_bp.route('/category/<string:name>', methods=['GET'])
def category_detail(name):
    try:
        return jsonify(get_category_detail(name))
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /summary-stats
# -----------------------------
@api_bp.route('/summary-stats', methods=['GET'])
def summary_stats():
    try:
        return jsonify(get_summary_stats())
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------
# GET /anomalies
# -----------------------------
@api_bp.route('/anomalies', methods=['GET'])
def anomalies():
    try:
        return jsonify(get_anomalies())
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# -----------------------------
# ADVANCED DEEP INSIGHTS ROUTES
# -----------------------------
@api_bp.route("/analytics/price-elasticity", methods=["GET"])
def api_price_elasticity():
    start_date, end_date, category, state = get_filters()
    data = get_price_elasticity(start_date, end_date, category, state)
    return jsonify(data)

@api_bp.route("/analytics/aov-trends", methods=["GET"])
def api_aov_trends():
    start_date, end_date, category, state = get_filters()
    data = get_aov_trends(start_date, end_date, category, state)
    return jsonify(data)

@api_bp.route("/analytics/cross-regional", methods=["GET"])
def api_cross_regional():
    start_date, end_date, category, state = get_filters()
    data = get_cross_regional_matrix(start_date, end_date, category, state)
    return jsonify(data)

@api_bp.route("/analytics/pareto-revenue", methods=["GET"])
def api_pareto_revenue():
    start_date, end_date, category, state = get_filters()
    data = get_pareto_revenue(start_date, end_date, category, state)
    return jsonify(data)

@api_bp.route("/analytics/basket-distribution", methods=["GET"])
def api_basket_distribution():
    start_date, end_date, category, state = get_filters()
    data = get_basket_distribution(start_date, end_date, category, state)
    return jsonify(data)

@api_bp.route("/analytics/day-of-week", methods=["GET"])
def api_day_of_week():
    start_date, end_date, category, state = get_filters()
    data = get_day_of_week_velocity(start_date, end_date, category, state)
    return jsonify(data)
