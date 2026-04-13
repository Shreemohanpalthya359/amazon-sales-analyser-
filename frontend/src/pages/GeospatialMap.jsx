import React, { useEffect, useState } from "react";
import IndiaMap from "../components/IndiaMap";
import { useFilters } from "../context/FilterContext";
import { getRevenue, getMonthlySales } from "../services/api";

const GeospatialMap = () => {
  const { filters } = useFilters();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    // Since IndiaMap doesn't have a direct "getMapData", we use getMonthlySales/getRevenue or create a new endpoint.
    // Actually, IndiaMap uses the 'revenue' per customer logic! 
    // In Dashboard.jsx, we passed it the result of getTopCustomers (which gets locations & revenues).
    // Let's use getTopCustomers from the backend, but we need ALL customers, not just top 5.
    // API has getCustomers which maps to get_all_customers.
    import("../services/api").then(({ getCustomers }) => {
      getCustomers(filters).then((custData) => {
        // Map customer data structure to what IndiaMap expects: [{ customer_name, revenue }]
        const mappedData = (custData || []).map(c => ({
          customer_name: c.name,
          revenue: c.total_spent
        }));
        setData(mappedData);
        setLoading(false);
      });
    });
  }, [filters]);

  return (
    <div className="h-full w-full flex flex-col p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-1 h-8 bg-pink-500 rounded-full" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">🗺️ 3D Geospatial Map</h1>
          <p className="text-sm text-gray-400 mt-0.5">Interactive revenue extrusion by state</p>
        </div>
      </div>

      {/* Full screen container */}
      <div className="flex-1 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden relative">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full mx-auto" />
          </div>
        ) : (
          <IndiaMap data={data} />
        )}
      </div>
    </div>
  );
};

export default GeospatialMap;
