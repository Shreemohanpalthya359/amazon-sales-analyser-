import React, { useEffect, useState } from "react";
import { getOrders } from "../services/api";
import { useFilters } from "../context/FilterContext";

const DrillDownModal = ({ type, value, onClose }) => {
  const { filters } = useFilters();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = {
      ...(type === "category" ? { category: value } : { location: value }),
      ...(filters.start_date ? { start_date: filters.start_date } : {}),
      ...(filters.end_date ? { end_date: filters.end_date } : {}),
    };
    getOrders(params).then((data) => {
      setOrders(data || []);
      setLoading(false);
    });
  }, [type, value, filters]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-3xl mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">
              {type === "category" ? "📦" : "📍"} Orders for{" "}
              <span className="text-blue-600 dark:text-blue-400">{value}</span>
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Showing up to 200 most recent orders
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl font-bold leading-none transition-colors"
          >
            ×
          </button>
        </div>

        {/* Table */}
        <div className="overflow-auto flex-1 px-6 py-4">
          {loading ? (
            <div className="text-center text-gray-500 py-8 animate-pulse">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="text-center text-gray-400 py-8">No orders found.</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  <th className="p-2 text-left rounded-tl-lg">Order ID</th>
                  <th className="p-2 text-left">Date</th>
                  <th className="p-2 text-left">Category</th>
                  <th className="p-2 text-left">Qty</th>
                  <th className="p-2 text-left">Amount</th>
                  <th className="p-2 text-left rounded-tr-lg">Location</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o, i) => (
                  <tr
                    key={i}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <td className="p-2 font-mono text-xs text-gray-600 dark:text-gray-400">{o.order_id}</td>
                    <td className="p-2 text-gray-700 dark:text-gray-300">{o.date}</td>
                    <td className="p-2">
                      <span className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 px-2 py-0.5 rounded-full text-xs">
                        {o.category}
                      </span>
                    </td>
                    <td className="p-2 text-gray-700 dark:text-gray-300">{o.quantity}</td>
                    <td className="p-2 font-semibold text-green-600 dark:text-green-400">
                      ₹{Number(o.total_amount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="p-2 text-gray-700 dark:text-gray-300">{o.customer_location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default DrillDownModal;
