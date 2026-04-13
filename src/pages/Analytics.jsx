import React, { useEffect, useState } from "react";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import { getDailyRevenue, getCategoryDetail } from "../services/api";
import { useFilters } from "../context/FilterContext";
import { Line, Bar } from "react-chartjs-2";
import "chart.js/auto";

const CATEGORIES = ["T-shirt", "Shirt", "Blazzer", "Trousers", "Perfume", "Shoes", "Watch", "Wallet", "Socks"];

const Analytics = () => {
  const { filters } = useFilters();
  const [heatmapData, setHeatmapData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("T-shirt");
  const [categoryData, setCategoryData] = useState(null);
  const [loadingHeatmap, setLoadingHeatmap] = useState(true);
  const [loadingCat, setLoadingCat] = useState(false);

  useEffect(() => {
    setLoadingHeatmap(true);
    getDailyRevenue(filters).then((data) => {
      const mapped = (data || []).map((d) => ({ date: d.date, count: Math.round(d.revenue / 10000) }));
      setHeatmapData(mapped);
      setLoadingHeatmap(false);
    });
  }, [filters]);

  useEffect(() => {
    setLoadingCat(true);
    getCategoryDetail(selectedCategory).then((d) => {
      setCategoryData(d);
      setLoadingCat(false);
    });
  }, [selectedCategory]);

  const chartTooltip = {
    backgroundColor: "rgba(15,23,42,0.95)",
    titleColor: "#e2e8f0",
    bodyColor: "#94a3b8",
    borderColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    padding: 12,
    cornerRadius: 10,
  };
  const chartScales = {
    x: { grid: { color: "rgba(148,163,184,0.06)" }, ticks: { color: "#94a3b8", font: { size: 11 } } },
    y: { grid: { color: "rgba(148,163,184,0.06)" }, ticks: { color: "#94a3b8", font: { size: 11 }, callback: (v) => `₹${(v/1e6).toFixed(1)}M` } },
  };

  const trendChart = categoryData?.trend ? {
    labels: categoryData.trend.map((t) => t.month),
    datasets: [{
      label: `${selectedCategory} Revenue`,
      data: categoryData.trend.map((t) => t.revenue),
      borderColor: "#6366f1",
      backgroundColor: "rgba(99,102,241,0.08)",
      fill: true,
      tension: 0.45,
      borderWidth: 2.5,
      pointRadius: 3,
    }],
  } : null;

  const locationChart = categoryData?.top_locations ? {
    labels: categoryData.top_locations.map((l) => l.location),
    datasets: [{
      label: "Revenue",
      data: categoryData.top_locations.map((l) => l.revenue),
      backgroundColor: ["#6366f1","#ec4899","#10b981","#f59e0b","#3b82f6"],
      borderRadius: 8,
      borderSkipped: false,
    }],
  } : null;

  return (
    <div style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Header */}
      <div className="animate-fade-in-up">
        <h1 className="section-title text-2xl">Analytics</h1>
        <p className="section-subtitle">Explore revenue patterns and category performance</p>
      </div>

      {/* KPI summary chips */}
      {categoryData && (
        <div className="flex flex-wrap gap-3 animate-fade-in-up delay-100">
          <div className="kpi-card kpi-card-indigo" style={{ padding: "16px 20px", flex: "1", minWidth: "160px" }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Category Revenue</p>
            <p className="text-2xl font-extrabold gradient-text-blue">
              ₹{((categoryData.total_revenue || 0) / 1e6).toFixed(2)}M
            </p>
          </div>
          <div className="kpi-card kpi-card-emerald" style={{ padding: "16px 20px", flex: "1", minWidth: "160px" }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Units Sold</p>
            <p className="text-2xl font-extrabold gradient-text-emerald">
              {(categoryData.total_quantity || 0).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="kpi-card kpi-card-amber" style={{ padding: "16px 20px", flex: "1", minWidth: "160px" }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">Avg. Price</p>
            <p className="text-2xl font-extrabold gradient-text-amber">
              ₹{(categoryData.avg_price || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>
      )}

      {/* Heatmap */}
      <div className="chart-card animate-fade-in-up delay-200">
        <div className="mb-5">
          <h2 className="section-title">Daily Revenue Heatmap</h2>
          <p className="section-subtitle">Darker shade = higher revenue on that day</p>
        </div>
        {loadingHeatmap ? (
          <div className="skeleton h-24" />
        ) : (
          <div className="overflow-x-auto">
            <CalendarHeatmap
              startDate={new Date("2022-03-01")}
              endDate={new Date("2022-06-30")}
              values={heatmapData}
              classForValue={(value) => {
                if (!value || value.count === 0) return "color-empty";
                if (value.count < 2) return "color-scale-1";
                if (value.count < 5) return "color-scale-2";
                if (value.count < 10) return "color-scale-3";
                return "color-scale-4";
              }}
              showWeekdayLabels
            />
          </div>
        )}
      </div>

      {/* Category Deep Dive */}
      <div className="chart-card animate-fade-in-up delay-300">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="section-title">Category Deep Dive</h2>
            <p className="section-subtitle">Select a category to explore its performance</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                id={`category-btn-${cat.toLowerCase()}`}
                onClick={() => setSelectedCategory(cat)}
                className={`chip ${selectedCategory === cat ? "active" : ""}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loadingCat ? (
          <div className="skeleton h-56" />
        ) : categoryData ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4">Monthly Revenue Trend</h3>
              {trendChart && (
                <Line
                  data={trendChart}
                  options={{
                    responsive: true,
                    plugins: { legend: { display: false }, tooltip: chartTooltip },
                    scales: chartScales,
                  }}
                />
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4">Top 5 Locations</h3>
              {locationChart && (
                <Bar
                  data={locationChart}
                  options={{
                    responsive: true,
                    plugins: { legend: { display: false }, tooltip: chartTooltip },
                    scales: chartScales,
                  }}
                />
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default Analytics;
