import React, { useEffect, useState, useMemo } from "react";
import ReactECharts from "echarts-for-react";
import { useFilters } from "../context/FilterContext";
import {
  getPriceElasticity,
  getAOVTrends,
  getCrossRegional,
  getParetoRevenue,
  getBasketDistribution,
  getDayOfWeekVelocity,
} from "../services/api";

// ─── Reusable chart card wrapper ────────────────────────────────────────────
const ChartCard = ({ title, subtitle, children, delayClass = "" }) => (
  <div className={`glass-card p-6 flex flex-col gap-2 animate-fade-in-up ${delayClass}`}>
    <div>
      <h2 className="font-bold text-slate-800 dark:text-white text-lg tracking-tight drop-shadow-sm">{title}</h2>
      {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
    </div>
    <div className="flex-1 mt-2">{children}</div>
  </div>
);

const CHART_H = { height: "320px" };

// ─── 1. Price Elasticity Scatter ────────────────────────────────────────────
const PriceElasticityChart = ({ data }) => {
  const option = useMemo(() => ({
    tooltip: {
      formatter: (p) => `${p.data[2]}<br/>Avg Price: ₹${p.data[0]}<br/>Units Sold: ${p.data[1].toLocaleString()}`,
      backgroundColor: "#1e293b",
      textStyle: { color: "#fff" },
    },
    xAxis: { name: "Avg Price (₹)", nameLocation: "middle", nameGap: 30, splitLine: { show: false } },
    yAxis: { name: "Units Sold", nameLocation: "middle", nameGap: 45 },
    series: [{
      type: "scatter",
      data: data.map((d) => [d.avg_price, d.total_quantity, d.product]),
      symbolSize: 18,
      itemStyle: {
        color: (p) => {
          const colors = ["#6366f1","#10b981","#f59e0b","#ef4444","#8b5cf6","#14b8a6"];
          return colors[p.dataIndex % colors.length];
        },
        opacity: 0.85,
      },
      label: { show: true, formatter: (p) => p.data[2], position: "top", fontSize: 10, color: "#94a3b8" },
    }],
    grid: { left: 60, right: 20, top: 20, bottom: 50 },
  }), [data]);

  return <ReactECharts option={option} style={CHART_H} />;
};

// ─── 2. AOV Trends Mixed Chart ──────────────────────────────────────────────
const AOVTrendsChart = ({ data }) => {
  const option = useMemo(() => ({
    tooltip: { trigger: "axis", backgroundColor: "#1e293b", textStyle: { color: "#fff" } },
    legend: { data: ["Order Volume", "Avg Order Value (₹)"], top: 0, textStyle: { color: "#94a3b8" } },
    xAxis: { type: "category", data: data.map((d) => d.month), axisLabel: { color: "#94a3b8", fontSize: 10 } },
    yAxis: [
      { type: "value", name: "Orders", nameTextStyle: { color: "#94a3b8" }, axisLabel: { color: "#94a3b8" } },
      { type: "value", name: "AOV (₹)", nameTextStyle: { color: "#94a3b8" }, axisLabel: { color: "#94a3b8", formatter: (v) => `₹${v}` }, position: "right" },
    ],
    series: [
      {
        name: "Order Volume",
        type: "bar",
        data: data.map((d) => d.order_volume),
        itemStyle: { color: "#6366f1", borderRadius: [4, 4, 0, 0] },
        barMaxWidth: 32,
      },
      {
        name: "Avg Order Value (₹)",
        type: "line",
        yAxisIndex: 1,
        data: data.map((d) => d.aov),
        smooth: true,
        lineStyle: { color: "#f59e0b", width: 3 },
        itemStyle: { color: "#f59e0b" },
        symbol: "circle",
        symbolSize: 6,
      },
    ],
    grid: { left: 50, right: 55, top: 40, bottom: 40 },
  }), [data]);

  return <ReactECharts option={option} style={CHART_H} />;
};

// ─── 3. Cross-Regional Heatmap ──────────────────────────────────────────────
const CrossRegionalChart = ({ data }) => {
  const categories = useMemo(() => [...new Set(data.map((d) => d.category))], [data]);
  const locations = useMemo(() => [...new Set(data.map((d) => d.location))], [data]);
  const maxVal = useMemo(() => Math.max(...data.map((d) => d.revenue), 1), [data]);

  const heatData = useMemo(() =>
    data.map((d) => [locations.indexOf(d.location), categories.indexOf(d.category), d.revenue]),
  [data, categories, locations]);

  const option = useMemo(() => ({
    tooltip: {
      formatter: (p) => `${categories[p.data[1]]} × ${locations[p.data[0]]}<br/>₹${(p.data[2] || 0).toLocaleString("en-IN")}`,
      backgroundColor: "#1e293b",
      textStyle: { color: "#fff" },
    },
    visualMap: { min: 0, max: maxVal, calculable: true, orient: "horizontal", left: "center", bottom: 0, inRange: { color: ["#eff6ff", "#1d4ed8"] }, textStyle: { color: "#94a3b8" } },
    xAxis: { type: "category", data: locations, axisLabel: { color: "#94a3b8", fontSize: 9, rotate: 35 } },
    yAxis: { type: "category", data: categories, axisLabel: { color: "#94a3b8", fontSize: 10 } },
    series: [{
      type: "heatmap",
      data: heatData,
      label: { show: false },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: "rgba(0,0,0,0.5)" } },
    }],
    grid: { left: 80, right: 20, top: 10, bottom: 80 },
  }), [heatData, categories, locations, maxVal]);

  return <ReactECharts option={option} style={CHART_H} />;
};

// ─── 4. Pareto Chart ────────────────────────────────────────────────────────
const ParetoChart = ({ data }) => {
  const option = useMemo(() => ({
    tooltip: { trigger: "axis", backgroundColor: "#1e293b", textStyle: { color: "#fff" } },
    legend: { data: ["Revenue", "Cumulative %"], top: 0, textStyle: { color: "#94a3b8" } },
    xAxis: {
      type: "category",
      data: data.map((d) => d.product),
      axisLabel: { color: "#94a3b8", fontSize: 9, rotate: 30, interval: 0 },
    },
    yAxis: [
      { type: "value", name: "Revenue (₹)", axisLabel: { color: "#94a3b8", formatter: (v) => `₹${(v/1e6).toFixed(1)}M` } },
      { type: "value", name: "Cumulative %", max: 100, axisLabel: { color: "#94a3b8", formatter: (v) => `${v}%` }, position: "right" },
    ],
    series: [
      {
        name: "Revenue",
        type: "bar",
        data: data.map((d) => d.revenue),
        itemStyle: { color: "#6366f1", borderRadius: [4, 4, 0, 0] },
        barMaxWidth: 28,
      },
      {
        name: "Cumulative %",
        type: "line",
        yAxisIndex: 1,
        data: data.map((d) => d.cumulative_percentage),
        smooth: true,
        lineStyle: { color: "#f43f5e", width: 2 },
        itemStyle: { color: "#f43f5e" },
        symbol: "circle",
        symbolSize: 5,
        markLine: {
          data: [{ yAxis: 80, name: "80%", lineStyle: { color: "#f59e0b", type: "dashed" } }],
          label: { color: "#f59e0b" },
        },
      },
    ],
    grid: { left: 60, right: 60, top: 40, bottom: 70 },
  }), [data]);

  return <ReactECharts option={option} style={CHART_H} />;
};

// ─── 5. Basket Distribution Histogram ───────────────────────────────────────
const BasketDistributionChart = ({ data }) => {
  const COLORS = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444"];
  const option = useMemo(() => ({
    tooltip: {
      trigger: "axis",
      formatter: (params) => `Order Bracket: ${params[0].name}<br/>Orders: ${params[0].value.toLocaleString()}`,
      backgroundColor: "#1e293b", textStyle: { color: "#fff" },
    },
    xAxis: { type: "category", data: data.map((d) => `₹${d.bracket}`), axisLabel: { color: "#94a3b8" } },
    yAxis: { type: "value", name: "Orders", axisLabel: { color: "#94a3b8" } },
    series: [{
      type: "bar",
      data: data.map((d, i) => ({ value: d.order_count, itemStyle: { color: COLORS[i % COLORS.length], borderRadius: [6, 6, 0, 0] } })),
      barMaxWidth: 60,
      label: { show: true, position: "top", formatter: "{c}", color: "#94a3b8", fontSize: 11 },
    }],
    grid: { left: 50, right: 20, top: 20, bottom: 40 },
  }), [data]);

  return <ReactECharts option={option} style={CHART_H} />;
};

// ─── 6. Day-of-Week Radar ────────────────────────────────────────────────────
const DayOfWeekChart = ({ data }) => {
  const days = data.map((d) => d.day_name);
  const option = useMemo(() => ({
    tooltip: { backgroundColor: "#1e293b", textStyle: { color: "#fff" } },
    legend: { data: ["Item Volume", "Order Volume"], bottom: 0, textStyle: { color: "#94a3b8" } },
    radar: {
      indicator: days.map((day) => ({ name: day, max: Math.max(...data.map((d) => d.item_volume), 1) })),
      radius: "60%",
      axisName: { color: "#94a3b8", fontSize: 11 },
      splitLine: { lineStyle: { color: "rgba(148,163,184,0.2)" } },
      splitArea: { show: false },
      axisLine: { lineStyle: { color: "rgba(148,163,184,0.2)" } },
    },
    series: [
      {
        type: "radar",
        name: "Item Volume",
        data: [{ value: data.map((d) => d.item_volume), name: "Item Volume", itemStyle: { color: "#6366f1" }, areaStyle: { color: "rgba(99,102,241,0.2)" }, lineStyle: { color: "#6366f1", width: 2 } }],
      },
      {
        type: "radar",
        name: "Order Volume",
        data: [{ value: data.map((d) => d.order_volume), name: "Order Volume", itemStyle: { color: "#f59e0b" }, areaStyle: { color: "rgba(245,158,11,0.15)" }, lineStyle: { color: "#f59e0b", width: 2 } }],
      },
    ],
  }), [data, days]);

  return <ReactECharts option={option} style={CHART_H} />;
};

// ─── Main Page ───────────────────────────────────────────────────────────────
const DeepInsights = () => {
  const { filters } = useFilters();

  const [elasticity, setElasticity] = useState([]);
  const [aovTrends, setAovTrends] = useState([]);
  const [crossRegional, setCrossRegional] = useState([]);
  const [pareto, setPareto] = useState([]);
  const [basket, setBasket] = useState([]);
  const [dayOfWeek, setDayOfWeek] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getPriceElasticity(filters),
      getAOVTrends(filters),
      getCrossRegional(filters),
      getParetoRevenue(filters),
      getBasketDistribution(filters),
      getDayOfWeekVelocity(filters),
    ]).then(([e, a, c, p, b, d]) => {
      setElasticity(e || []);
      setAovTrends(a || []);
      setCrossRegional(c || []);
      setPareto(p || []);
      setBasket(b || []);
      setDayOfWeek(d || []);
      setLoading(false);
    });
  }, [filters]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="text-center space-y-3">
          <div className="animate-spin w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto" />
          <p className="text-gray-400 text-sm">Loading deep insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-1 h-8 bg-indigo-500 rounded-full" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">🔬 Deep Insights</h1>
          <p className="text-sm text-gray-400 mt-0.5">Advanced analytics — filtered by your current date range, category & state selection</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <ChartCard
          title="📊 Price Elasticity"
          subtitle="Avg price vs. total units sold per product — spot pricing sweet-spots"
          delayClass="[animation-delay:100ms]"
        >
          <PriceElasticityChart data={elasticity} />
        </ChartCard>

        <ChartCard
          title="📈 AOV & Order Volume Trends"
          subtitle="Monthly order count (bars) vs. average order value (line)"
          delayClass="[animation-delay:200ms]"
        >
          <AOVTrendsChart data={aovTrends} />
        </ChartCard>

        <ChartCard
          title="🌐 Cross-Regional Product Affinity"
          subtitle="Revenue heatmap: which categories sell best in each state"
          delayClass="[animation-delay:300ms]"
        >
          <CrossRegionalChart data={crossRegional} />
        </ChartCard>

        <ChartCard
          title="🎯 Revenue Pareto (80/20 Rule)"
          subtitle="Sorted product revenue with cumulative % — dashed line marks the 80% threshold"
          delayClass="[animation-delay:400ms]"
        >
          <ParetoChart data={pareto} />
        </ChartCard>

        <ChartCard
          title="🛒 Basket Distribution"
          subtitle="How many orders fall into each spend bracket (₹)"
          delayClass="[animation-delay:500ms]"
        >
          <BasketDistributionChart data={basket} />
        </ChartCard>

        <ChartCard
          title="🕐 Day-of-Week Velocity"
          subtitle="Radar view of item volume and order count across the week — great for logistics planning"
          delayClass="[animation-delay:600ms]"
        >
          <DayOfWeekChart data={dayOfWeek} />
        </ChartCard>

      </div>
    </div>
  );
};

export default DeepInsights;
