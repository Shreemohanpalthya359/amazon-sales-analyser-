import os
import sqlite3
import pandas as pd
import numpy as np

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "db", "database.db")

# -----------------------------------
# DATABASE CONNECTION
# -----------------------------------
def get_connection():
    return sqlite3.connect(DB_PATH)

def load_data(query: str, params=None) -> pd.DataFrame:
    conn = get_connection()
    df = pd.read_sql_query(query, conn, params=params)
    conn.close()
    
    # Globally sanitize data: convert Infinity/NaN to 0 or None to prevent Frontend JSON.parse crashes
    df = df.replace([np.inf, -np.inf], 0)
    df = df.fillna(0)
    
    return df


# -----------------------------------
# FILTER CLAUSE BUILDER
# -----------------------------------
def build_filter_clause(start_date=None, end_date=None, category=None, state=None):
    """Returns a (WHERE clause string, params list) tuple."""
    conditions = []
    params = []
    if start_date:
        conditions.append("date >= ?")
        params.append(start_date)
    if end_date:
        conditions.append("date <= ?")
        params.append(end_date)
    if category:
        conditions.append("category = ?")
        params.append(category)
    if state:
        # Case-insensitive match to handle mixed-case DB entries (MAHARASHTRA vs Maharashtra)
        conditions.append("UPPER(customer_location) = UPPER(?)")
        params.append(state)
    where = ("WHERE " + " AND ".join(conditions)) if conditions else ""
    return where, params


# -----------------------------------
# 1. TOTAL REVENUE
# -----------------------------------
def get_total_revenue(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    query = f"SELECT SUM(quantity * price) as total_revenue, COUNT(order_id) as total_orders FROM sales {where}"
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(query, params)
    result = cursor.fetchone()
    conn.close()
    
    total_revenue = result[0] if result and result[0] else 0
    total_orders = result[1] if result and result[1] else 0
    return {
        "total_revenue": float(total_revenue),
        "total_orders": int(total_orders)
    }


# -----------------------------------
# 2. MONTHLY SALES
# -----------------------------------
def get_monthly_sales(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    base_cond = "date IS NOT NULL AND date != ''"
    if where:
        where = where + f" AND {base_cond}"
    else:
        where = f"WHERE {base_cond}"
    query = f"""
        SELECT strftime('%Y-%m', date) as month, SUM(quantity * price) as revenue 
        FROM sales 
        {where}
        GROUP BY month 
        ORDER BY month
    """
    df = load_data(query, params)
    if df.empty:
        return []
    df = df.fillna({'revenue': 0, 'month': 'Unknown'})
    return df.to_dict(orient="records")


# -----------------------------------
# 3. TOP PRODUCTS
# -----------------------------------
def get_top_products(limit=5, start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    query = f"""
        SELECT category as product, SUM(quantity * price) as revenue 
        FROM sales 
        {where}
        GROUP BY category 
        ORDER BY revenue DESC 
        LIMIT {limit}
    """
    df = load_data(query, params)
    if df.empty:
        return []
    df = df.fillna({'revenue': 0, 'product': 'Unknown'})
    return df.to_dict(orient="records")


# -----------------------------------
# 4. TOP CUSTOMERS
# -----------------------------------
def get_top_customers(limit=5, start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    query = f"""
        SELECT customer_location as customer_name, SUM(quantity * price) as revenue 
        FROM sales 
        {where}
        GROUP BY customer_location 
        ORDER BY revenue DESC 
        LIMIT {limit}
    """
    df = load_data(query, params)
    if df.empty:
        return []
    df = df.fillna({'revenue': 0, 'customer_name': 'Unknown'})
    return df.to_dict(orient="records")


# -----------------------------------
# 5. ALL CUSTOMERS
# -----------------------------------
def get_all_customers(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    query = f"""
        SELECT customer_location as name, COUNT(order_id) as orders, ROUND(SUM(quantity * price), 2) as total_spent
        FROM sales 
        {where}
        GROUP BY customer_location 
        ORDER BY orders DESC 
    """
    df = load_data(query, params)
    if df.empty:
        return []
    df = df.fillna({'total_spent': 0, 'orders': 0, 'name': 'Unknown'})
    return df.to_dict(orient="records")


# -----------------------------------
# 6. ALL PRODUCTS
# -----------------------------------
def get_all_products(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    query = f"""
        SELECT category as name, ROUND(SUM(quantity * price) / SUM(quantity), 2) as price, SUM(quantity) as stock 
        FROM sales 
        {where}
        GROUP BY category 
        ORDER BY stock DESC 
    """
    df = load_data(query, params)
    if df.empty:
        return []
    df = df.fillna({'price': 0, 'stock': 0, 'name': 'Unknown'})
    return df.to_dict(orient="records")


# -----------------------------------
# 7. EXPORT CSV (filtered)
# -----------------------------------
def get_export_data(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    query = f"""
        SELECT order_id, date, category, quantity, total_amount, customer_location
        FROM sales
        {where}
        ORDER BY date DESC
    """
    df = load_data(query, params)
    return df


# -----------------------------------
# 8. CATEGORIES LIST
# -----------------------------------
def get_categories():
    query = "SELECT DISTINCT category FROM sales WHERE category IS NOT NULL ORDER BY category"
    df = load_data(query)
    return df['category'].tolist() if not df.empty else []


# -----------------------------------
# 9. PREDICTIVE FORECAST (3 months)
# -----------------------------------
def get_forecast():
    """Simple linear regression on monthly revenue to predict next 3 months."""
    try:
        from sklearn.linear_model import LinearRegression
        import numpy as np

        query = """
            SELECT strftime('%Y-%m', date) as month, SUM(quantity * price) as revenue 
            FROM sales 
            WHERE date IS NOT NULL AND date != ''
            GROUP BY month 
            ORDER BY month
        """
        df = load_data(query)
        if df.empty or len(df) < 2:
            return []

        df = df.fillna({'revenue': 0})
        df['month_idx'] = range(len(df))

        X = df[['month_idx']].values
        y = df['revenue'].values

        model = LinearRegression()
        model.fit(X, y)

        # Predict next 3 months
        last_idx = df['month_idx'].max()
        forecast_indices = [[last_idx + i] for i in range(1, 4)]
        forecast_revenues = model.predict(forecast_indices)

        # Generate month labels
        last_month = pd.to_datetime(df['month'].iloc[-1] + "-01")
        forecast_months = [
            (last_month + pd.DateOffset(months=i)).strftime('%Y-%m')
            for i in range(1, 4)
        ]

        return [
            {"month": m, "revenue": max(0, float(r)), "forecasted": True}
            for m, r in zip(forecast_months, forecast_revenues)
        ]
    except ImportError:
        return []


# -----------------------------------
# 10. AI INSIGHTS (mock engine)
# -----------------------------------
def get_insights(start_date=None, end_date=None, category=None, state=None):
    """Generate structured business insights from the dataset."""
    revenue_data = get_total_revenue(start_date, end_date, category)
    monthly = get_monthly_sales(start_date, end_date, category)
    top_customers = get_top_customers(3, start_date, end_date, category)
    top_products = get_top_products(3, start_date, end_date, category)

    total = revenue_data.get('total_revenue', 0)
    insights = []

    # Revenue trend
    if len(monthly) >= 2:
        first_rev = monthly[0]['revenue']
        last_rev = monthly[-1]['revenue']
        if last_rev < first_rev:
            pct = round(((first_rev - last_rev) / first_rev) * 100, 1)
            insights.append(f"⚠️ Revenue declined by {pct}% from {monthly[0]['month']} to {monthly[-1]['month']}. Consider running targeted promotions to reverse the trend.")
        else:
            pct = round(((last_rev - first_rev) / first_rev) * 100, 1)
            insights.append(f"📈 Revenue grew by {pct}% from {monthly[0]['month']} to {monthly[-1]['month']}. Growth momentum is strong.")

    # Top customer insight
    if top_customers:
        top = top_customers[0]
        share = round((top['revenue'] / total) * 100, 1) if total else 0
        insights.append(f"🏆 {top['customer_name']} leads all regions with ₹{top['revenue']:,.0f} in revenue, representing {share}% of total sales.")

    # Top product insight
    if top_products:
        top_p = top_products[0]
        insights.append(f"🛍️ {top_p['product']} is the highest grossing category at ₹{top_p['revenue']:,.0f}. Prioritize its stock availability.")

    # Total revenue headline
    insights.append(f"💰 Total gross revenue across all recorded sales is ₹{total:,.2f}.")

    return insights


# -----------------------------------
# 11. ORDERS HISTORY (paginated)
# -----------------------------------
def get_orders_history(page=1, limit=50, start_date=None, end_date=None, category=None, state=None, search=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    if search:
        search_cond = "(order_id LIKE ? OR customer_location LIKE ? OR category LIKE ?)"
        search_param = f"%{search}%"
        if where:
            where += f" AND {search_cond}"
        else:
            where = f"WHERE {search_cond}"
        params.extend([search_param, search_param, search_param])

    offset = (page - 1) * limit
    count_query = f"SELECT COUNT(*) FROM sales {where}"
    data_query = f"""
        SELECT order_id, date, category, quantity, 
               ROUND(price, 2) as price,
               ROUND(total_amount, 2) as total_amount, 
               customer_location
        FROM sales {where}
        ORDER BY date DESC
        LIMIT {limit} OFFSET {offset}
    """
    conn = get_connection()
    total = pd.read_sql_query(count_query, conn, params=params).iloc[0, 0]
    df = pd.read_sql_query(data_query, conn, params=params)
    conn.close()
    df = df.fillna({'total_amount': 0, 'price': 0, 'customer_location': 'Unknown'})
    # replace inf values
    df = df.replace([float('inf'), float('-inf')], 0)
    return {
        "data": df.to_dict(orient="records"),
        "total": int(total),
        "page": page,
        "limit": limit,
        "pages": max(1, -(-int(total) // limit))
    }


# -----------------------------------
# 12. DAILY REVENUE (for calendar heatmap)
# -----------------------------------
def get_daily_revenue(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    base = "date IS NOT NULL AND date != '' AND date != 'nan'"
    where = (where + f" AND {base}") if where else f"WHERE {base}"
    query = f"""
        SELECT date, ROUND(SUM(total_amount), 2) as revenue, COUNT(order_id) as orders
        FROM sales
        {where}
        GROUP BY date
        ORDER BY date
    """
    df = load_data(query, params)
    if df.empty:
        return []
    df = df.fillna({'revenue': 0, 'orders': 0})
    return df.to_dict(orient="records")


# -----------------------------------
# 13. CATEGORY DETAIL
# -----------------------------------
def get_category_detail(category_name):
    params = [category_name]
    
    # Category summary Stats
    summary_query = """
        SELECT ROUND(SUM(total_amount), 2) as total_revenue,
               SUM(quantity) as total_quantity,
               ROUND(SUM(total_amount) / SUM(quantity), 2) as avg_price
        FROM sales
        WHERE category = ?
    """
    
    # Monthly trend for this category
    trend_query = """
        SELECT strftime('%Y-%m', date) as month, 
               ROUND(SUM(total_amount), 2) as revenue,
               COUNT(order_id) as orders
        FROM sales
        WHERE category = ? AND date IS NOT NULL
        GROUP BY month ORDER BY month
    """
    # Top locations for this category
    location_query = """
        SELECT customer_location as location,
               COUNT(order_id) as orders,
               ROUND(SUM(total_amount), 2) as revenue
        FROM sales
        WHERE category = ?
        GROUP BY customer_location
        ORDER BY revenue DESC LIMIT 5
    """
    conn = get_connection()
    summary_df = pd.read_sql_query(summary_query, conn, params=params)
    trend_df = pd.read_sql_query(trend_query, conn, params=params)
    loc_df = pd.read_sql_query(location_query, conn, params=params)
    conn.close()
    
    trend_df = trend_df.fillna({'revenue': 0, 'orders': 0})
    loc_df = loc_df.fillna({'revenue': 0, 'orders': 0, 'location': 'Unknown'})
    
    total_rev = summary_df['total_revenue'].iloc[0] if not summary_df.empty and pd.notnull(summary_df['total_revenue'].iloc[0]) else 0
    total_qty = summary_df['total_quantity'].iloc[0] if not summary_df.empty and pd.notnull(summary_df['total_quantity'].iloc[0]) else 0
    avg_price = summary_df['avg_price'].iloc[0] if not summary_df.empty and pd.notnull(summary_df['avg_price'].iloc[0]) else 0
    
    return {
        "category": category_name,
        "total_revenue": float(total_rev),
        "total_quantity": int(total_qty),
        "avg_price": float(avg_price),
        "trend": trend_df.to_dict(orient="records"),
        "top_locations": loc_df.to_dict(orient="records"),
    }


# -----------------------------------
# 14. SUMMARY STATS
# -----------------------------------
def get_summary_stats():
    conn = get_connection()
    stats = {}
    queries = {
        "total_orders": "SELECT COUNT(order_id) FROM sales",
        "total_revenue": "SELECT ROUND(SUM(total_amount), 2) FROM sales",
        "avg_order_value": "SELECT ROUND(AVG(total_amount), 2) FROM sales WHERE total_amount > 0",
        "total_categories": "SELECT COUNT(DISTINCT category) FROM sales",
        "total_locations": "SELECT COUNT(DISTINCT customer_location) FROM sales",
        "date_range_days": "SELECT CAST(julianday(MAX(date)) - julianday(MIN(date)) AS INTEGER) FROM sales WHERE date IS NOT NULL",
    }
    for key, q in queries.items():
        result = conn.execute(q).fetchone()
        stats[key] = result[0] if result and result[0] is not None else 0
    conn.close()
    return stats


# -----------------------------------
# 15. ANOMALY DETECTION
# -----------------------------------
def get_anomalies():
    """Returns dates where daily revenue deviates >2 std from mean."""
    query = """
        SELECT date, ROUND(SUM(total_amount), 2) as revenue
        FROM sales
        WHERE date IS NOT NULL AND date != ''
        GROUP BY date ORDER BY date
    """
    df = load_data(query)
    if df.empty or len(df) < 5:
        return []
    df = df.fillna({'revenue': 0})
    mean = df['revenue'].mean()
    std = df['revenue'].std()
    if std == 0:
        return []
    df['z_score'] = (df['revenue'] - mean) / std
    anomalies = df[df['z_score'].abs() > 2].copy()
    anomalies['type'] = anomalies['z_score'].apply(lambda z: 'spike' if z > 0 else 'drop')
    return anomalies[['date', 'revenue', 'z_score', 'type']].to_dict(orient="records")


# -----------------------------------
# 16. PRICE ELASTICITY (SCATTER)
# -----------------------------------
def get_price_elasticity(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    query = f"""
        SELECT product, ROUND(AVG(price), 2) as avg_price, SUM(quantity) as total_quantity 
        FROM sales 
        {where}
        GROUP BY product 
    """
    df = load_data(query, params)
    if df.empty: return []
    return df.to_dict(orient="records")


# -----------------------------------
# 17. AOV & MARGIN TRENDS (MIXED)
# -----------------------------------
def get_aov_trends(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    base_cond = "date IS NOT NULL AND date != ''"
    if where: where += f" AND {base_cond}"
    else: where = f"WHERE {base_cond}"
    query = f"""
        SELECT strftime('%Y-%m', date) as month, 
               COUNT(order_id) as order_volume, 
               ROUND(AVG(total_amount), 2) as aov
        FROM sales 
        {where}
        GROUP BY month 
        ORDER BY month
    """
    df = load_data(query, params)
    if df.empty: return []
    return df.to_dict(orient="records")


# -----------------------------------
# 18. CROSS-REGIONAL AFFINITY (HEATMAP)
# -----------------------------------
def get_cross_regional_matrix(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    query = f"""
        SELECT category, customer_location as location, ROUND(SUM(total_amount), 2) as revenue
        FROM sales 
        {where}
        GROUP BY category, customer_location
    """
    df = load_data(query, params)
    if df.empty: return []
    return df.to_dict(orient="records")


# -----------------------------------
# 19. REVENUE PARETO CHART
# -----------------------------------
def get_pareto_revenue(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    query = f"""
        SELECT product, ROUND(SUM(total_amount), 2) as revenue
        FROM sales 
        {where}
        GROUP BY product
        ORDER BY revenue DESC
    """
    df = load_data(query, params)
    if df.empty: return []
    df['cumulative_percentage'] = (df['revenue'].cumsum() / df['revenue'].sum()) * 100
    df['cumulative_percentage'] = df['cumulative_percentage'].round(1)
    return df.to_dict(orient="records")


# -----------------------------------
# 20. BASKET DISTRIBUTION (HISTOGRAM)
# -----------------------------------
def get_basket_distribution(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    # Bins: 0-50, 50-100, 100-200, 200-500, 500+
    query = f"""
        SELECT 
            CASE 
                WHEN total_amount < 50 THEN '0-50'
                WHEN total_amount < 100 THEN '50-100'
                WHEN total_amount < 200 THEN '100-200'
                WHEN total_amount < 500 THEN '200-500'
                ELSE '500+' 
            END as bracket,
            COUNT(order_id) as order_count
        FROM sales 
        {where}
        GROUP BY bracket
    """
    df = load_data(query, params)
    if df.empty: return []
    # Custom sort manually
    order = {'0-50': 1, '50-100': 2, '100-200': 3, '200-500': 4, '500+': 5}
    df['sort_order'] = df['bracket'].map(order)
    df = df.sort_values('sort_order').drop(columns=['sort_order'])
    return df.to_dict(orient="records")


# -----------------------------------
# 21. DAY-OF-WEEK VELOCITY (RADAR)
# -----------------------------------
def get_day_of_week_velocity(start_date=None, end_date=None, category=None, state=None):
    where, params = build_filter_clause(start_date, end_date, category, state)
    query = f"""
        SELECT strftime('%w', date) as day_of_week, 
               SUM(quantity) as item_volume,
               COUNT(order_id) as order_volume
        FROM sales 
        {where}
        GROUP BY day_of_week
    """
    df = load_data(query, params)
    if df.empty: return []
    
    # 0=Sunday, 1=Monday...
    day_map = {
        '0': 'Sunday', '1': 'Monday', '2': 'Tuesday', 
        '3': 'Wednesday', '4': 'Thursday', '5': 'Friday', '6': 'Saturday'
    }
    df['day_name'] = df['day_of_week'].map(day_map)
    # Filter out None which might happen if date is bad
    df = df.dropna(subset=['day_name'])
    
    # Ensure all days are present
    all_days = pd.DataFrame([
        {'day_of_week': '0', 'day_name': 'Sunday', 'item_volume': 0, 'order_volume': 0},
        {'day_of_week': '1', 'day_name': 'Monday', 'item_volume': 0, 'order_volume': 0},
        {'day_of_week': '2', 'day_name': 'Tuesday', 'item_volume': 0, 'order_volume': 0},
        {'day_of_week': '3', 'day_name': 'Wednesday', 'item_volume': 0, 'order_volume': 0},
        {'day_of_week': '4', 'day_name': 'Thursday', 'item_volume': 0, 'order_volume': 0},
        {'day_of_week': '5', 'day_name': 'Friday', 'item_volume': 0, 'order_volume': 0},
        {'day_of_week': '6', 'day_name': 'Saturday', 'item_volume': 0, 'order_volume': 0},
    ])
    
    # Merge and update
    df = pd.merge(all_days[['day_name']], df, on='day_name', how='left').fillna({'item_volume': 0, 'order_volume': 0})
    return df[['day_name', 'item_volume', 'order_volume']].to_dict(orient="records")