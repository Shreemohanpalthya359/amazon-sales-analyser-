import React, { useEffect, useState, useMemo } from "react";
import ReactECharts from "echarts-for-react";
import * as echarts from "echarts";
import "echarts-gl";
import * as topojson from "topojson-client";

// Mapping to normalize variations in state names between our DB and TopoJSON
const STATE_NAME_MAP = {
  "ANDAMAN & NICOBAR": "Andaman and Nicobar",
  "ANDHRA PRADESH": "Andhra Pradesh",
  "ARUNACHAL PRADESH": "Arunanchal Pradesh",
  "ASSAM": "Assam",
  "BIHAR": "Bihar",
  "CHANDIGARH": "Chandigarh",
  "CHHATTISGARH": "Chhattisgarh",
  "DADRA AND NAGAR": "Dadara and Nagar Havelli",
  "DELHI": "NCT of Delhi",
  "NEW DELHI": "NCT of Delhi",
  "GOA": "Goa",
  "GUJARAT": "Gujarat",
  "HARYANA": "Haryana",
  "HIMACHAL PRADESH": "Himachal Pradesh",
  "JAMMU & KASHMIR": "Jammu and Kashmir",
  "JHARKHAND": "Jharkhand",
  "KARNATAKA": "Karnataka",
  "KERALA": "Kerala",
  "LADAKH": "Jammu and Kashmir", // Fallback if Ladakh not in topojson separate
  "LAKSHADWEEP": "Lakshadweep",
  "MADHYA PRADESH": "Madhya Pradesh",
  "MAHARASHTRA": "Maharashtra",
  "MANIPUR": "Manipur",
  "MEGHALAYA": "Meghalaya",
  "MIZORAM": "Mizoram",
  "NAGALAND": "Nagaland",
  "ODISHA": "Odisha",
  "ORISSA": "Odisha",
  "PUDUCHERRY": "Puducherry",
  "PONDICHERRY": "Puducherry",
  "PUNJAB": "Punjab",
  "RAJASTHAN": "Rajasthan",
  "RAJSTHAN": "Rajasthan",
  "SIKKIM": "Sikkim",
  "TAMIL NADU": "Tamil Nadu",
  "TELANGANA": "Telangana",
  "TRIPURA": "Tripura",
  "UTTAR PRADESH": "Uttar Pradesh",
  "UTTARAKHAND": "Uttarakhand",
  "WEST BENGAL": "West Bengal"
};

const normalizeName = (name) => {
  if (!name) return "Unknown";
  const upper = name.toUpperCase().trim();
  return STATE_NAME_MAP[upper] || name;
};

const IndiaMap = ({ data }) => {
  const [mapLoaded, setMapLoaded] = useState(false);

  // Aggregate revenue data by normalized state name
  const stateDataArray = useMemo(() => {
    const map = {};
    data.forEach((d) => {
      const stateName = normalizeName(d.customer_name);
      if (!map[stateName]) {
        map[stateName] = 0;
      }
      map[stateName] += d.revenue || 0;
    });

    // Convert to array format for ECharts
    return Object.keys(map).map((name) => ({
      name,
      value: map[name],
    }));
  }, [data]);

  const maxRevenue = useMemo(() => {
    const values = stateDataArray.map((d) => d.value);
    return values.length > 0 ? Math.max(...values) : 1;
  }, [stateDataArray]);

  useEffect(() => {
    // Fetch and register the TopoJSON converted to GeoJSON
    fetch("/india-states.json")
      .then((res) => res.json())
      .then((topoData) => {
        // Highcharts standard india map has objects key as 'default'
        const geojsonData = topojson.feature(topoData, topoData.objects.default);
        echarts.registerMap("india", geojsonData);
        setMapLoaded(true);
      })
      .catch((err) => console.error("Could not load map data:", err));
  }, []);

  if (!mapLoaded) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center bg-gray-50 dark:bg-gray-800/50 rounded-xl relative overflow-hidden p-4">
        <div className="animate-pulse text-gray-400">Loading 3D Map Engine...</div>
      </div>
    );
  }

  const option = {
    tooltip: {
      show: true,
      formatter: function (params) {
        if (params.name && params.value !== undefined) {
          return `${params.name} — ₹${params.value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
        }
        return params.name;
      },
      backgroundColor: "rgba(30, 41, 59, 0.9)",
      textStyle: { color: "#fff", fontSize: 13, fontWeight: "bold" },
      borderWidth: 0,
      padding: 10,
      borderRadius: 8,
    },
    visualMap: {
      show: true,
      min: 0,
      max: maxRevenue,
      calculable: true,
      realtime: false,
      inRange: {
        color: ["#3b82f6", "#2dd4bf", "#facc15", "#f43f5e"],
      },
      textStyle: { color: "#94a3b8", fontSize: 10 },
      bottom: "20",
      left: "20",
      itemHeight: 80,
      itemWidth: 12,
    },
    series: [
      {
        type: "map3D",
        map: "india",
        roam: true,
        // Force aspect ratio so it doesn't get squeezed horizontally
        boxWidth: 70,
        boxDepth: 85,
        regionHeight: 1.5,
        itemStyle: {
          color: "#334155", // A nicer slate-grey base so non-data states are visible
          opacity: 1,
          borderWidth: 0.5,
          borderColor: "#0f172a",
        },
        label: {
          show: false,
        },
        emphasis: {
          label: {
            show: true,
            textStyle: {
              color: "#fff",
              fontSize: 14,
              backgroundColor: "transparent",
            },
          },
          itemStyle: {
            color: "#f97316", // Warm orange highlight
          },
        },
        instancing: true,
        // Extrude height dynamically based on value
        data: stateDataArray.map((item) => ({
          name: item.name,
          value: item.value,
          height: 1.5 + (item.value / maxRevenue) * 8, // Scale height gracefully
        })),
        viewControl: {
          autoRotate: false,
          distance: 100, // Pushed out comfortably
          alpha: 40,
          beta: -15, // Let it orbit organically
          minAlpha: 10,
          maxAlpha: 85,
        },
        light: {
          main: {
            intensity: 1.5,
            shadow: true,
            shadowQuality: 'high',
            alpha: 30,
            beta: -30,
          },
          ambient: {
            intensity: 0.8, // Brighter ambient prevents black voids
          },
        },
      },
    ],
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative bg-gray-50 dark:bg-gray-800/50 rounded-xl overflow-hidden p-0">
      <ReactECharts
        option={option}
        style={{ height: "100%", width: "100%", minHeight: "400px" }}
        opts={{ renderer: "canvas" }}
      />
      <div className="absolute bottom-4 right-4 text-[10px] text-gray-400 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10 hidden sm:block pointer-events-none">
        Left-click & drag to rotate • Scroll to zoom
      </div>
    </div>
  );
};

export default IndiaMap;
