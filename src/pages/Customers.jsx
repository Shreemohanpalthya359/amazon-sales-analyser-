import React, { useState, useEffect } from "react";
import DataTable from "react-data-table-component";
import { getCustomers } from "../services/api";
import { useFilters } from "../context/FilterContext";

const columns = [
  {
    name: "Location",
    selector: (row) => row.name || "Unknown",
    sortable: true,
    cell: (row) => (
      <div className="flex items-center gap-2.5 py-1">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
          style={{ background: "linear-gradient(135deg, #6366f1, #4f46e5)" }}
        >
          {(row.name || "?")[0].toUpperCase()}
        </div>
        <span className="font-medium">{row.name || "Unknown"}</span>
      </div>
    ),
  },
  {
    name: "Orders",
    selector: (row) => row.orders || 0,
    sortable: true,
    cell: (row) => (
      <span className="badge badge-blue">{row.orders}</span>
    ),
  },
  {
    name: "Total Spent",
    selector: (row) => row.total_spent || 0,
    sortable: true,
    cell: (row) => (
      <span className="font-semibold" style={{ color: "#10b981" }}>
        ₹{Number(row.total_spent || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
      </span>
    ),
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

const Customers = () => {
  const { filters } = useFilters();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    getCustomers(filters).then((data) => {
      setCustomers(data || []);
      setLoading(false);
    });
  }, [filters]);

  const filtered = customers.filter((c) =>
    (c.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = customers.reduce((acc, c) => acc + (c.total_spent || 0), 0);

  return (
    <div style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="section-title text-2xl">Customers</h1>
          <p className="section-subtitle">{filtered.length} active locations</p>
        </div>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M9.5 9.5l3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
          </div>
          <input
            id="customers-search"
            type="text"
            placeholder="Search by location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: "36px", width: "260px" }}
          />
        </div>
      </div>

      {/* Summary tiles */}
      {!loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 animate-fade-in-up delay-100">
          <div className="kpi-card kpi-card-indigo" style={{ padding: "16px 20px" }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Total Locations</p>
            <p className="text-2xl font-extrabold gradient-text-blue">{customers.length}</p>
          </div>
          <div className="kpi-card kpi-card-emerald" style={{ padding: "16px 20px" }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Total Revenue</p>
            <p className="text-2xl font-extrabold gradient-text-emerald">
              ₹{(totalRevenue / 1e6).toFixed(1)}M
            </p>
          </div>
          <div className="kpi-card kpi-card-pink" style={{ padding: "16px 20px" }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">Top Location</p>
            <p className="text-lg font-extrabold gradient-text-pink truncate">{customers[0]?.name || "—"}</p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="chart-card overflow-hidden animate-fade-in-up delay-200">
        <DataTable
          columns={columns}
          data={filtered}
          progressPending={loading}
          progressComponent={
            <div className="py-12 flex flex-col gap-3 w-full px-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="skeleton h-10 w-full" />
              ))}
            </div>
          }
          pagination
          paginationPerPage={15}
          paginationRowsPerPageOptions={[10, 15, 25, 50]}
          customStyles={customStyles}
          highlightOnHover
          responsive
          noDataComponent={
            <div className="py-16 flex flex-col items-center gap-3">
              <span className="text-4xl">📍</span>
              <p className="text-sm text-slate-400 font-medium">No customers found</p>
            </div>
          }
        />
      </div>
    </div>
  );
};

export default Customers;