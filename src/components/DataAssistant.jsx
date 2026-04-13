import React, { useEffect, useState } from "react";
import { getInsights } from "../services/api";
import { useFilters } from "../context/FilterContext";

const DataAssistant = () => {
  const { filters } = useFilters();
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(true);

  useEffect(() => {
    setLoading(true);
    getInsights(filters).then((data) => {
      setInsights(data || []);
      setLoading(false);
    });
  }, [filters]);

  return (
    <div className="relative overflow-hidden group">
      {/* Decorative gradient background glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-brand-500/20 to-purple-500/20 blur-xl opacity-0 transition-opacity duration-1000 group-hover:opacity-100 dark:from-brand-500/10 dark:to-purple-500/10" />

      <div className="relative bg-gradient-to-br from-indigo-50/80 to-blue-50/80 dark:from-slate-800/80 dark:to-slate-900/80 backdrop-blur-xl border border-indigo-200/50 dark:border-indigo-800/50 rounded-2xl shadow-sm p-5 animate-fade-in-up [animation-delay:300ms]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl drop-shadow-sm animate-pulse-glow">🤖</span>
            <h2 className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 uppercase tracking-widest">
              AI Insights Assistant
            </h2>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-100/50 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 dark:hover:bg-indigo-900/50 transition-colors"
          >
            {expanded ? "Collapse ▲" : "Expand ▼"}
          </button>
        </div>

        {expanded && (
          <div className="space-y-3">
            {loading ? (
              <div className="flex items-center gap-3 text-sm text-indigo-500 dark:text-indigo-400 animate-pulse bg-white/50 dark:bg-slate-800/50 rounded-xl px-5 py-4">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                </div>
                <span className="font-medium">Analyzing multidimensional data metrics...</span>
              </div>
            ) : insights.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No advanced insights available for the current filter criteria.</p>
            ) : (
              insights.map((insight, i) => (
                <div
                  key={i}
                  className="text-sm font-medium text-slate-700 dark:text-slate-300 bg-white/60 dark:bg-slate-800/60 backdrop-blur-md rounded-xl px-5 py-3 border border-white/50 dark:border-white/5 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.01]"
                >
                  {insight}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DataAssistant;
