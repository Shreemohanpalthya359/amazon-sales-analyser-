import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:5050/api",
  headers: { "Content-Type": "application/json" },
});

// Re-attach JWT on every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers["Authorization"] = `Bearer ${token}`;
  return config;
});

const handleError = (error) => {
  console.error("API Error:", error?.response?.data || error.message);
  return null;
};

const toParams = (filters = {}) => {
  const p = new URLSearchParams();
  if (filters.start_date) p.set("start_date", filters.start_date);
  if (filters.end_date) p.set("end_date", filters.end_date);
  if (filters.category) p.set("category", filters.category);
  if (filters.stateLocation) p.set("state", filters.stateLocation);
  return p.toString() ? `?${p.toString()}` : "";
};

export const getMonthlySales = async (filters) => {
  try { return (await API.get(`/monthly-sales${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getRevenue = async (filters) => {
  try { return (await API.get(`/revenue${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || {}; }
};

export const getTopProducts = async (filters) => {
  try { return (await API.get(`/top-products${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getTopCustomers = async (filters) => {
  try { return (await API.get(`/top-customers${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getProducts = async (filters) => {
  try { return (await API.get(`/products${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getCustomers = async (filters) => {
  try { return (await API.get(`/customers${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getCategories = async () => {
  try { return (await API.get("/categories")).data; }
  catch (e) { return handleError(e) || []; }
};

export const getStates = async () => {
  try { return (await API.get("/states")).data; }
  catch (e) { return handleError(e) || []; }
};

export const getForecast = async () => {
  try { return (await API.get("/forecast")).data; }
  catch (e) { return handleError(e) || []; }
};

export const getInsights = async (filters) => {
  try { return (await API.get(`/insights${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getOrders = async (params = {}) => {
  const p = new URLSearchParams(params);
  try { return (await API.get(`/orders?${p.toString()}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getOrdersHistory = async ({ page = 1, limit = 50, search = "", filters = {} }) => {
  const p = new URLSearchParams({ page, limit });
  if (search) p.set("search", search);
  if (filters.start_date) p.set("start_date", filters.start_date);
  if (filters.end_date) p.set("end_date", filters.end_date);
  if (filters.category) p.set("category", filters.category);
  if (filters.stateLocation) p.set("state", filters.stateLocation);
  try { return (await API.get(`/orders-history?${p.toString()}`)).data; }
  catch (e) { return handleError(e) || { data: [], total: 0, pages: 1 }; }
};

export const getDailyRevenue = async (filters) => {
  try { return (await API.get(`/daily-revenue${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getCategoryDetail = async (name) => {
  try { return (await API.get(`/category/${encodeURIComponent(name)}`)).data; }
  catch (e) { return handleError(e) || {}; }
};

export const getSummaryStats = async () => {
  try { return (await API.get("/summary-stats")).data; }
  catch (e) { return handleError(e) || {}; }
};

export const getAnomalies = async () => {
  try { return (await API.get("/anomalies")).data; }
  catch (e) { return handleError(e) || []; }
};

// ─── Deep Insights API calls ───────────────────────────────────────────────

export const getPriceElasticity = async (filters) => {
  try { return (await API.get(`/analytics/price-elasticity${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getAOVTrends = async (filters) => {
  try { return (await API.get(`/analytics/aov-trends${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getCrossRegional = async (filters) => {
  try { return (await API.get(`/analytics/cross-regional${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getParetoRevenue = async (filters) => {
  try { return (await API.get(`/analytics/pareto-revenue${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getBasketDistribution = async (filters) => {
  try { return (await API.get(`/analytics/basket-distribution${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getDayOfWeekVelocity = async (filters) => {
  try { return (await API.get(`/analytics/day-of-week${toParams(filters)}`)).data; }
  catch (e) { return handleError(e) || []; }
};

export const getExportUrl = (filters = {}) => {
  const p = toParams(filters);
  return `http://127.0.0.1:5050/api/export${p}`;
};