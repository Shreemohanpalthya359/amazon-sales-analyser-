"""
pytest unit tests for analytics service.
Run: cd backend && pytest tests/ -v
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import pytest
from services.analytics import (
    get_total_revenue,
    get_monthly_sales,
    get_top_products,
    get_top_customers,
    get_categories,
    get_summary_stats,
    get_anomalies,
    get_forecast,
    get_orders_history,
    get_daily_revenue,
)


def test_total_revenue_is_numeric():
    result = get_total_revenue()
    assert isinstance(result, dict)
    assert "total_revenue" in result
    assert isinstance(result["total_revenue"], (int, float))
    assert result["total_revenue"] >= 0


def test_monthly_sales_is_list():
    result = get_monthly_sales()
    assert isinstance(result, list)
    if result:
        assert "month" in result[0]
        assert "revenue" in result[0]


def test_top_products_limit():
    result = get_top_products(limit=3)
    assert isinstance(result, list)
    assert len(result) <= 3


def test_top_customers_not_empty():
    result = get_top_customers()
    assert isinstance(result, list)
    assert len(result) > 0


def test_categories_is_list_of_strings():
    result = get_categories()
    assert isinstance(result, list)
    assert all(isinstance(c, str) for c in result)


def test_summary_stats_keys():
    result = get_summary_stats()
    expected_keys = ["total_orders", "total_revenue", "avg_order_value", "total_categories"]
    for key in expected_keys:
        assert key in result


def test_anomalies_structure():
    result = get_anomalies()
    assert isinstance(result, list)
    if result:
        assert "date" in result[0]
        assert "revenue" in result[0]
        assert "type" in result[0]
        assert result[0]["type"] in ("spike", "drop")


def test_forecast_returns_future_months():
    result = get_forecast()
    assert isinstance(result, list)
    if result:
        assert "month" in result[0]
        assert "revenue" in result[0]
        assert result[0].get("forecasted") is True


def test_orders_history_pagination():
    result = get_orders_history(page=1, limit=10)
    assert "data" in result
    assert "total" in result
    assert "pages" in result
    assert len(result["data"]) <= 10


def test_daily_revenue_dates():
    result = get_daily_revenue()
    assert isinstance(result, list)
    if result:
        assert "date" in result[0]
        assert "revenue" in result[0]


def test_filter_by_category():
    result = get_monthly_sales(category="T-shirt")
    assert isinstance(result, list)


def test_filter_by_date_range():
    result = get_total_revenue(start_date="2022-04-01", end_date="2022-04-30")
    assert result["total_revenue"] >= 0
