import React, { useState, useEffect } from "react";
import DataTable from "react-data-table-component";
import { getProducts } from "../services/api";
import { useFilters } from "../context/FilterContext";

const CATEGORY_COLORS = {
  "T-shirt": "badge-blue",
  "Shirt": "badge-indigo",
  "Shoes": "badge-yellow",
  "Watch": "badge-purple",
  "Wallet": "badge-green",
  "Perfume": "badge-red",
  "Blazzer": "badge-indigo",
  "Trousers": "badge-blue",
  "Socks": "badge-green",
  default: "badge-blue",
};

const columns = [
  {
    name: "Category",
    selector: (row) => row.name || "Unknown",
    sortable: true,
    cell: (row) => (
      <div className="flex items-center gap-2 py-1">
        <span className={`badge ${CATEGORY_COLORS[row.name] || CATEGORY_COLORS.default}`}>
          {row.name}
        </span>
      </div>
    ),
  },
  {
    name: "Avg. Price",
    selector: (row) => row.price || 0,
    sortable: true,
    cell: (row) => (
      <span className="font-semibold" style={{ color: "#f59e0b" }}>
        ₹{Number(row.price || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
      </span>
    ),
  },
  {
    name: "Units Sold",
    selector: (row) => row.stock || 0,
    sortable: true,
    cell: (row) => (
      <span className="badge badge-purple">
        {Number(row.stock || 0).toLocaleString()}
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
      "&:hover": { backgroundColor: "rgba(99,102,241,0.04)", transform: "translateX(2px)" },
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

const Products = () => {
  const { filters } = useFilters();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    getProducts(filters).then((data) => {
      setProducts(data || []);
      setLoading(false);
    });
  }, [filters]);

  const filtered = products.filter((p) =>
    (p.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="section-title text-2xl">Products</h1>
          <p className="section-subtitle">{filtered.length} categories tracked</p>
        </div>
        <div className="relative">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M9.5 9.5l3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
          </div>
          <input
            id="products-search"
            type="text"
            placeholder="Search category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: "36px", width: "260px" }}
          />
        </div>
      </div>

      {/* Table */}
      <div className="chart-card overflow-hidden animate-fade-in-up delay-100">
        <DataTable
          columns={columns}
          data={filtered}
          progressPending={loading}
          progressComponent={
            <div className="py-12 flex flex-col gap-3 w-full px-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="skeleton h-10 w-full" />
              ))}
            </div>
          }
          pagination
          paginationPerPage={10}
          paginationRowsPerPageOptions={[10, 25, 50]}
          customStyles={customStyles}
          highlightOnHover
          responsive
          noDataComponent={
            <div className="py-16 flex flex-col items-center gap-3">
              <span className="text-4xl">📦</span>
              <p className="text-sm text-slate-400 font-medium">No products found</p>
              <p className="text-xs text-slate-500">Try adjusting your search or filters</p>
            </div>
          }
        />
      </div>
    </div>
  );
};

export default Products;