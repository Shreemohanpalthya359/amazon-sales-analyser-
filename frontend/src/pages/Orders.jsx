import React, { useState, useEffect, useCallback } from "react";
import DataTable from "react-data-table-component";
import { getOrdersHistory } from "../services/api";
import { useFilters } from "../context/FilterContext";
import { useNavigate } from "react-router-dom";

const CATEGORY_BADGE = {
  "T-shirt":  "badge-blue",
  "Shirt":    "badge-indigo",
  "Shoes":    "badge-yellow",
  "Watch":    "badge-purple",
  "Wallet":   "badge-green",
  "Perfume":  "badge-red",
  "Blazzer":  "badge-indigo",
  "Trousers": "badge-blue",
  "Socks":    "badge-green",
  default:    "badge-blue",
};

const columns = [
  {
    name: "Order ID",
    selector: (r) => r.order_id,
    cell: (r) => (
      <span className="font-mono text-xs" style={{ color: "#94a3b8", letterSpacing: "0.02em" }}>
        {r.order_id}
      </span>
    ),
    sortable: true,
    width: "180px",
  },
  {
    name: "Date",
    selector: (r) => r.date,
    sortable: true,
    width: "110px",
    cell: (r) => <span className="text-sm">{r.date}</span>,
  },
  {
    name: "Category",
    selector: (r) => r.category,
    sortable: true,
    cell: (r) => (
      <span className={`badge ${CATEGORY_BADGE[r.category] || CATEGORY_BADGE.default}`}>
        {r.category}
      </span>
    ),
  },
  {
    name: "Qty",
    selector: (r) => r.quantity,
    sortable: true,
    width: "70px",
    cell: (r) => <span className="font-semibold">{r.quantity}</span>,
  },
  {
    name: "Amount",
    selector: (r) => r.total_amount,
    sortable: true,
    cell: (r) => (
      <span className="font-bold" style={{ color: "#10b981" }}>
        ₹{Number(r.total_amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
      </span>
    ),
  },
  {
    name: "Location",
    selector: (r) => r.customer_location,
    sortable: true,
    cell: (r) => <span className="text-sm">{r.customer_location}</span>,
  },
];

const customStyles = {
  headRow: {
    style: {
      backgroundColor: "rgba(15,23,42,0.4)",
      fontSize: "11px",
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: "0.08em",
      color: "#64748b",
      borderBottom: "1px solid rgba(148,163,184,0.08)",
      minHeight: "44px",
    }
  },
  headCells: { style: { color: "#64748b", paddingLeft: "16px" } },
  rows: {
    style: {
      backgroundColor: "transparent",
      borderBottomColor: "rgba(148,163,184,0.06)",
      fontSize: "13.5px",
      minHeight: "52px",
      "&:hover": { backgroundColor: "rgba(99,102,241,0.04)" },
      transition: "all 0.15s",
    }
  },
  cells: { style: { paddingLeft: "16px" } },
  pagination: {
    style: {
      backgroundColor: "transparent",
      color: "#94a3b8",
      borderTopColor: "rgba(148,163,184,0.08)",
      fontSize: "12px",
    }
  },
  table: { style: { backgroundColor: "transparent" } },
};

const CATEGORIES = ["T-shirt", "Shirt", "Blazzer", "Trousers", "Perfume", "Shoes", "Watch", "Wallet", "Socks"];

const Orders = () => {
  const { filters } = useFilters();
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const res = await getOrdersHistory({ page, limit, search, filters });
    setData(res?.data || []);
    setTotal(res?.total || 0);
    setLoading(false);
  }, [page, limit, search, filters]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalAmount = data.reduce((acc, r) => acc + Number(r.total_amount || 0), 0);

  return (
    <div style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="section-title text-2xl">Orders History</h1>
          <p className="section-subtitle">{total.toLocaleString()} total records</p>
        </div>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M9.5 9.5l3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
          </div>
          <input
            id="orders-search"
            type="text"
            placeholder="Search by ID, location, category..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="form-input"
            style={{ paddingLeft: "36px", width: "300px" }}
          />
        </div>
      </div>

      {/* Page summary */}
      {!loading && data.length > 0 && (
        <div className="flex items-center gap-2 px-1 animate-fade-in-up delay-100">
          <span className="text-xs text-slate-500">Page total:</span>
          <span className="text-sm font-semibold" style={{ color: "#10b981" }}>
            ₹{totalAmount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
          </span>
          <span className="text-xs text-slate-400">across {data.length} orders</span>
        </div>
      )}

      {/* Category quick-filter chips */}
      <div className="flex flex-wrap gap-2 animate-fade-in-up delay-100">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            id={`order-cat-${cat.toLowerCase()}`}
            onClick={() => navigate(`/analytics?category=${cat}`)}
            className="chip"
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="chart-card overflow-hidden animate-fade-in-up delay-200">
        <DataTable
          columns={columns}
          data={data}
          progressPending={loading}
          progressComponent={
            <div className="py-12 flex flex-col gap-3 w-full px-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="skeleton h-10 w-full" />
              ))}
            </div>
          }
          pagination
          paginationServer
          paginationTotalRows={total}
          paginationPerPage={limit}
          paginationRowsPerPageOptions={[25, 50, 100]}
          onChangePage={(p) => setPage(p)}
          onChangeRowsPerPage={(newLimit) => { setLimit(newLimit); setPage(1); }}
          customStyles={customStyles}
          highlightOnHover
          responsive
          noDataComponent={
            <div className="py-16 flex flex-col items-center gap-3">
              <span className="text-4xl">🧾</span>
              <p className="text-sm text-slate-400 font-medium">No orders found</p>
              <p className="text-xs text-slate-500">Try adjusting your search or filters</p>
            </div>
          }
        />
      </div>
    </div>
  );
};

export default Orders;
