import React, { useEffect, useState } from "react";
import {
  getMonthlySales, getRevenue, getTopProducts, getTopCustomers, getForecast, getAnomalies,
} from "../services/api";
import { useFilters } from "../context/FilterContext";
import DataAssistant from "../components/DataAssistant";
import DrillDownModal from "../components/DrillDownModal";
import PDFExport from "../components/PDFExport";
import { copyShareLink } from "../utils/shareLink";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import "chart.js/auto";
import toast from "react-hot-toast";

/* ─────────────────────────────────────────────────────────────
   KPI CARD
───────────────────────────────────────────────────────────── */
const KPICard = ({ label, value, subtitle, icon, variant = "blue", trend, delayClass = "" }) => {
  const variants = {
    blue:    { cls: "kpi-card-blue",    gradient: "linear-gradient(135deg,#3b82f6,#6366f1)",  shadow: "rgba(59,130,246,0.2)" },
    emerald: { cls: "kpi-card-emerald", gradient: "linear-gradient(135deg,#10b981,#06b6d4)",  shadow: "rgba(16,185,129,0.2)" },
    pink:    { cls: "kpi-card-pink",    gradient: "linear-gradient(135deg,#ec4899,#f43f5e)",  shadow: "rgba(236,72,153,0.2)" },
    amber:   { cls: "kpi-card-amber",   gradient: "linear-gradient(135deg,#f59e0b,#f97316)",  shadow: "rgba(245,158,11,0.2)" },
    purple:  { cls: "kpi-card-purple",  gradient: "linear-gradient(135deg,#8b5cf6,#6366f1)",  shadow: "rgba(139,92,246,0.2)" },
    indigo:  { cls: "kpi-card-indigo",  gradient: "linear-gradient(135deg,#6366f1,#4f46e5)",  shadow: "rgba(99,102,241,0.2)" },
  };
  const v = variants[variant] || variants.blue;
  const trendUp = trend > 0;

  return (
    <div
      data-pdf-capture
      className={`kpi-card ${v.cls} ${delayClass} animate-fade-in-up`}
    >
      {/* Background icon watermark */}
      <div
        className="absolute -right-3 -bottom-3 text-6xl opacity-[0.06] select-none pointer-events-none"
        aria-hidden
      >
        {icon}
      </div>

      {/* Icon pill */}
      <div
        className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl mb-4 shadow-lg"
        style={{ background: v.gradient, boxShadow: `0 8px 24px ${v.shadow}` }}
      >
        {icon}
      </div>

      {/* Label */}
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-1">
        {label}
      </p>

      {/* Value */}
      <p
        className="text-3xl font-extrabold leading-none mb-1"
        style={{
          background: v.gradient,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        {value}
      </p>

      {/* Subtitle / trend */}
      <div className="flex items-center gap-2 mt-2">
        {subtitle && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
        )}
        {trend !== undefined && (
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
              trendUp
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400"
                : "bg-red-50 text-red-500 dark:bg-red-900/20 dark:text-red-400"
            }`}
          >
            {trendUp ? "▲" : "▼"} {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────
   SKELETON
───────────────────────────────────────────────────────────── */
const Skeleton = ({ className = "" }) => (
  <div className={`skeleton ${className}`} />
);

/* ─────────────────────────────────────────────────────────────
   DASHBOARD
───────────────────────────────────────────────────────────── */
const Dashboard = () => {
  const { filters } = useFilters();
  const [sales, setSales] = useState([]);
  const [forecast, setForecast] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [revenue, setRevenue] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getMonthlySales(filters), getRevenue(filters),
      getTopProducts(filters), getTopCustomers(filters),
      getForecast(), getAnomalies(),
    ]).then(([s, r, p, c, f, a]) => {
      setSales(s || []);
      setRevenue(r?.total_revenue || 0);
      setTotalOrders(r?.total_orders || 0);
      setProducts(p || []);
      setCustomers(c || []);
      setForecast(f || []);
      setAnomalies(a || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [filters]);

  /* ── Loading State ── */
  if (loading) {
    return (
      <div className="p-7 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-72" />)}
        </div>
      </div>
    );
  }

  /* ── Chart Data ── */
  const allMonths = [...sales.map((s) => s.month), ...forecast.map((f) => f.month)];
  const allRevenues = [...sales.map((s) => s.revenue), ...forecast.map(() => null)];
  const allForecast = [...sales.map(() => null), ...forecast.map((f) => f.revenue)];
  if (sales.length > 0 && forecast.length > 0)
    allForecast[sales.length - 1] = sales[sales.length - 1].revenue;

  const anomalyDates = new Set(anomalies.map((a) => a.date?.substring(0, 7)));

  const chartDefaults = {
    plugins: {
      legend: {
        labels: {
          color: "#94a3b8",
          font: { family: "'Inter', sans-serif", size: 12 },
          padding: 16,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: "rgba(15,23,42,0.95)",
        titleColor: "#e2e8f0",
        bodyColor: "#94a3b8",
        borderColor: "rgba(255,255,255,0.08)",
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
      },
    },
    scales: {
      x: {
        grid: { color: "rgba(148,163,184,0.06)" },
        ticks: { color: "#94a3b8", font: { size: 11 } },
      },
      y: {
        grid: { color: "rgba(148,163,184,0.06)" },
        ticks: {
          color: "#94a3b8",
          font: { size: 11 },
          callback: (v) => `₹${(v / 1e6).toFixed(1)}M`,
        },
      },
    },
  };

  const salesChart = {
    labels: allMonths,
    datasets: [
      {
        label: "Actual Revenue",
        data: allRevenues,
        borderColor: "#6366f1",
        backgroundColor: "rgba(99,102,241,0.08)",
        tension: 0.45,
        fill: true,
        spanGaps: true,
        borderWidth: 2.5,
        pointBackgroundColor: allMonths.map((m) => anomalyDates.has(m) ? "#ef4444" : "#6366f1"),
        pointRadius: allMonths.map((m) => anomalyDates.has(m) ? 7 : 3),
        pointHoverRadius: 6,
      },
      {
        label: "Forecast",
        data: allForecast,
        borderColor: "#f59e0b",
        backgroundColor: "rgba(245,158,11,0.06)",
        borderDash: [6, 4],
        tension: 0.45,
        fill: true,
        spanGaps: true,
        borderWidth: 2,
        pointRadius: 3,
      },
    ],
  };

  const COLORS = ["#6366f1", "#ec4899", "#10b981", "#f59e0b", "#3b82f6"];
  const productChart = {
    labels: products.map((p) => p.product),
    datasets: [{
      label: "Revenue",
      data: products.map((p) => p.revenue),
      backgroundColor: COLORS,
      borderRadius: 8,
      borderSkipped: false,
    }],
  };

  const donutChart = {
    labels: products.slice(0, 5).map((p) => p.product),
    datasets: [{
      data: products.slice(0, 5).map((p) => p.revenue),
      backgroundColor: COLORS,
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  const handleChartClick = (elems, data, type) => {
    if (!elems.length) return;
    setModal({ type, value: data.labels[elems[0].index] });
  };

  const handleShare = () => {
    copyShareLink(filters);
    toast.success("Share link copied to clipboard!", { icon: "🔗", duration: 3000 });
  };

  /* ── KPI derivations ── */
  const avgOrderValue = totalOrders > 0 ? revenue / totalOrders : 0;

  return (
    <div style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "24px" }}>

      {/* ── Header Row ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 animate-fade-in-up">
        <div>
          <h1 className="section-title text-2xl">Overview</h1>
          <p className="section-subtitle">Real-time sales intelligence dashboard</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleShare} className="btn-ghost">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M10.5 9.33a2.17 2.17 0 100 4.34 2.17 2.17 0 000-4.34zM3.5.33a2.17 2.17 0 100 4.34A2.17 2.17 0 003.5.33zm7 4.34a2.17 2.17 0 100 4.34 2.17 2.17 0 000-4.34z" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M5.6 2.5L8.4 4.17M5.6 9.83L8.4 8.17" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            Share View
          </button>
          <PDFExport />
        </div>
      </div>

      {/* ── KPI Bento Grid ── */}
      <div data-tour="kpi" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-5">
        <KPICard
          label="Total Revenue"
          value={`₹${(revenue / 1e6).toFixed(2)}M`}
          subtitle="Across all categories"
          icon="💰"
          variant="indigo"
          trend={12}
        />
        <KPICard
          label="Total Orders"
          value={totalOrders.toLocaleString("en-IN")}
          subtitle="From all locations"
          icon="🛒"
          variant="emerald"
          trend={8}
          delayClass="delay-100"
        />
        <KPICard
          label="Avg. Order Value"
          value={`₹${avgOrderValue.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
          subtitle="Per transaction"
          icon="📊"
          variant="amber"
          trend={-3}
          delayClass="delay-200"
        />
        <KPICard
          label="Top Category"
          value={products[0]?.product || "N/A"}
          subtitle={products[0] ? `₹${(products[0].revenue / 1e6).toFixed(1)}M revenue` : ""}
          icon="🛍️"
          variant="pink"
          delayClass="delay-300"
        />
        <KPICard
          label="Top Region"
          value={customers[0]?.customer_name || "N/A"}
          subtitle={customers[0] ? `${customers[0]?.orders || "—"} orders` : ""}
          icon="🏆"
          variant="blue"
          delayClass="delay-400"
        />
        <KPICard
          label="Anomalies Detected"
          value={anomalies.length}
          subtitle="Revenue spikes/drops"
          icon={anomalies.length > 0 ? "⚠️" : "✅"}
          variant="purple"
          delayClass="delay-500"
        />
      </div>

      {/* ── Anomaly Banner ── */}
      {anomalies.length > 0 && (
        <div className="anomaly-alert animate-fade-in-up delay-200">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
              {anomalies.length} anomalous revenue {anomalies.length === 1 ? "day" : "days"} detected
            </p>
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
              Revenue spikes and drops beyond 2σ are highlighted as <strong className="text-red-500">red dots</strong> on the chart
            </p>
          </div>
        </div>
      )}

      {/* ── AI Insights ── */}
      <div data-tour="ai-insights" className="animate-fade-in-up delay-300">
        <DataAssistant />
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up delay-400">
        {/* Sales + Forecast — 2/3 width */}
        <div data-pdf-capture className="chart-card lg:col-span-2">
          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="section-title">Monthly Sales & Forecast</h2>
              <p className="section-subtitle">Red dots indicate anomalous revenue days</p>
            </div>
            <span className="badge badge-indigo">Live</span>
          </div>
          <Line
            data={salesChart}
            options={{
              responsive: true,
              ...chartDefaults,
            }}
          />
        </div>

        {/* Donut — 1/3 width */}
        <div data-pdf-capture className="chart-card flex flex-col">
          <div className="mb-5">
            <h2 className="section-title">Revenue Split</h2>
            <p className="section-subtitle">Top 5 categories</p>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <div style={{ maxWidth: 220, width: "100%" }}>
              <Doughnut
                data={donutChart}
                options={{
                  responsive: true,
                  cutout: "68%",
                  plugins: {
                    legend: {
                      position: "bottom",
                      labels: {
                        color: "#94a3b8",
                        font: { family: "'Inter', sans-serif", size: 11 },
                        padding: 12,
                        usePointStyle: true,
                        pointStyleWidth: 8,
                      },
                    },
                    tooltip: chartDefaults.plugins.tooltip,
                  },
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Bar Chart ── */}
      <div data-pdf-capture className="chart-card animate-fade-in-up delay-500">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="section-title">Revenue by Category</h2>
            <p className="section-subtitle">Click a bar to drill down into orders</p>
          </div>
        </div>
        <Bar
          data={productChart}
          options={{
            responsive: true,
            onClick: (_, e) => handleChartClick(e, productChart, "category"),
            plugins: {
              legend: { display: false },
              tooltip: chartDefaults.plugins.tooltip,
            },
            scales: chartDefaults.scales,
          }}
        />
      </div>

      {/* ── Top Customers ── */}
      {customers.length > 0 && (
        <div className="chart-card animate-fade-in-up delay-500">
          <div className="mb-5">
            <h2 className="section-title">Top Regions by Revenue</h2>
            <p className="section-subtitle">Highest performing customer locations</p>
          </div>
          <div className="space-y-3">
            {customers.slice(0, 5).map((c, i) => {
              const max = customers[0]?.revenue || 1;
              const pct = Math.round(((c.revenue || 0) / max) * 100);
              return (
                <div key={i} className="flex items-center gap-4">
                  <span
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    style={{ background: COLORS[i] }}
                  >
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium dark:text-white truncate">{c.customer_name || c.name}</span>
                      <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 ml-4 flex-shrink-0">
                        ₹{((c.revenue || 0) / 1e6).toFixed(1)}M
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{ width: `${pct}%`, background: COLORS[i] }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {modal && (
        <DrillDownModal type={modal.type} value={modal.value} onClose={() => setModal(null)} />
      )}
    </div>
  );
};

export default Dashboard;