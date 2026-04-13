import React, { useEffect, useState } from "react";
import { useFilters } from "../context/FilterContext";
import { getExportUrl, getStates } from "../services/api";

const FilterBar = () => {
  const { filters, updateFilter, resetFilters, categories } = useFilters();
  const [states, setStates] = useState([]);

  useEffect(() => {
    getStates().then((data) => setStates(data || []));
  }, []);

  return (
    <div
      data-tour="filterbar"
      className="glass-panel sticky top-[60px] z-30 flex-shrink-0"
      style={{ borderTop: "1px solid rgba(148,163,184,0.1)" }}
    >
      <div className="flex flex-wrap items-center gap-3 px-6 py-3">
        {/* Date filters */}
        <div className="flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-slate-400 flex-shrink-0">
            <rect x="1.5" y="2" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M1.5 5.5h11M4.5 1v2M9.5 1v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
          <input
            type="date"
            value={filters.start_date}
            onChange={(e) => updateFilter("start_date", e.target.value)}
            className="form-select text-xs"
            style={{ fontSize: "12.5px", padding: "7px 12px" }}
          />
          <span className="text-slate-400 text-xs">→</span>
          <input
            type="date"
            value={filters.end_date}
            onChange={(e) => updateFilter("end_date", e.target.value)}
            className="form-select text-xs"
            style={{ fontSize: "12.5px", padding: "7px 12px" }}
          />
        </div>

        {/* Divider */}
        <div className="w-px h-5 bg-slate-200 dark:bg-white/8" />

        {/* Category */}
        <div className="flex items-center gap-2">
          <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) => updateFilter("category", e.target.value)}
            className="form-select"
            style={{ fontSize: "12.5px", padding: "7px 12px" }}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* State */}
        <div className="flex items-center gap-2">
          <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            State
          </label>
          <select
            value={filters.stateLocation}
            onChange={(e) => updateFilter("stateLocation", e.target.value)}
            className="form-select"
            style={{ fontSize: "12.5px", padding: "7px 12px" }}
          >
            <option value="">All States</option>
            {states.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Active filter indicators */}
        <div className="flex items-center gap-1.5">
          {filters.category && (
            <span className="badge badge-indigo flex items-center gap-1">
              {filters.category}
              <button onClick={() => updateFilter("category", "")} className="ml-1 hover:text-indigo-900 font-bold">×</button>
            </span>
          )}
          {filters.stateLocation && (
            <span className="badge badge-blue flex items-center gap-1">
              {filters.stateLocation}
              <button onClick={() => updateFilter("stateLocation", "")} className="ml-1 hover:text-blue-900 font-bold">×</button>
            </span>
          )}
        </div>

        {/* Reset */}
        <button
          onClick={resetFilters}
          className="btn-ghost"
          style={{ padding: "7px 14px", fontSize: "12.5px" }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M1 6a5 5 0 105-5 5 5 0 00-3.54 1.46L1 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            <path d="M1 1v3h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Reset
        </button>

        {/* Export */}
        <a
          data-tour="export"
          href={getExportUrl(filters)}
          download="amazon_sales_export.csv"
          className="btn-primary ml-auto"
          style={{ padding: "7px 16px", fontSize: "12.5px" }}
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M6.5 1v8M3.5 6.5l3 3 3-3M1.5 10v1.5a1 1 0 001 1h9a1 1 0 001-1V10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Export CSV
        </a>
      </div>
    </div>
  );
};

export default FilterBar;
