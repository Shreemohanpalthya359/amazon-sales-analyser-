import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { FilterProvider } from "./context/FilterContext";
import Sidebar from "./components/sidebar";
import Navbar from "./components/Navbar";
import FilterBar from "./components/FilterBar";
import LiveTicker from "./components/LiveTicker";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";
import Analytics from "./pages/Analytics";
import DeepInsights from "./pages/DeepInsights";
import GeospatialMap from "./pages/GeospatialMap";
import OnboardingTour from "./components/OnboardingTour";

const AppShell = () => {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });
  const { user } = useAuth();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <FilterProvider>
      <div className="flex h-screen overflow-hidden" style={{ background: "var(--surface-1)" }}>
        {/* Sidebar */}
        <Sidebar toggleDark={() => setDarkMode(!darkMode)} darkMode={darkMode} />

        {/* Content area — uses CSS vars for dynamic sidebar offset */}
        <div
          className="flex flex-col flex-1 overflow-hidden"
          style={{ marginLeft: "260px", transition: "margin-left 0.3s" }}
          id="main-content-area"
        >
          <Navbar />
          <FilterBar />
          <main className="flex-1 overflow-y-auto" style={{ background: "var(--surface-1)" }}>
            <Routes>
              <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
              <Route path="/customers" element={<ProtectedRoute><Customers /></ProtectedRoute>} />
              <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
              <Route path="/insights" element={<ProtectedRoute><DeepInsights /></ProtectedRoute>} />
              <Route path="/map" element={<ProtectedRoute><GeospatialMap /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>

        <LiveTicker />
        <OnboardingTour />
      </div>

      {/* Toast notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: darkMode ? "#161b22" : "#ffffff",
            color: darkMode ? "#e6edf3" : "#1e293b",
            border: darkMode ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(148,163,184,0.2)",
            borderRadius: "14px",
            fontSize: "13.5px",
            fontWeight: "500",
            boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
          },
          success: { iconTheme: { primary: "#10b981", secondary: "white" } },
          error: { iconTheme: { primary: "#ef4444", secondary: "white" } },
        }}
      />
    </FilterProvider>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;