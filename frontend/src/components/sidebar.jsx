import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_SECTIONS = [
  {
    label: "Main",
    items: [
      { path: "/", label: "Dashboard", icon: "📈", emoji: true },
      { path: "/products", label: "Products", icon: "📦", emoji: true },
      { path: "/customers", label: "Customers", icon: "📍", emoji: true },
      { path: "/orders", label: "Orders", icon: "🧾", emoji: true },
      { path: "/analytics", label: "Analytics", icon: "🔍", emoji: true },
    ],
  },
  {
    label: "Advanced",
    items: [
      { path: "/map", label: "Geospatial Map", icon: "🗺️", emoji: true },
      { path: "/insights", label: "Deep Insights", icon: "🔬", emoji: true },
    ],
  },
];

const Sidebar = ({ toggleDark, darkMode }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`glass-sidebar fixed top-0 left-0 h-screen flex flex-col z-50 transition-all duration-300 ${collapsed ? "w-[72px]" : "w-[260px]"}`}
      style={{ willChange: "width" }}
    >
      {/* ─── Logo ─── */}
      <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: "var(--sidebar-border)" }}>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 shadow-lg"
          style={{ background: "linear-gradient(135deg, #6366f1, #4f46e5)", boxShadow: "0 4px 16px rgba(99,102,241,0.4)" }}
        >
          📊
        </div>
        {!collapsed && (
          <div className="animate-fade-in-up min-w-0">
            <h1 className="font-bold text-white text-sm leading-tight truncate">DataNova</h1>
            <p className="text-xs" style={{ color: "var(--sidebar-text)" }}>Sales Intelligence</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center transition-all hover:bg-white/10"
          style={{ color: "var(--sidebar-text)" }}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            {collapsed
              ? <path d="M3 7H11M7 3L11 7L7 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              : <path d="M11 7H3M7 3L3 7L7 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            }
          </svg>
        </button>
      </div>

      {/* ─── Nav ─── */}
      <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-5">
            {!collapsed && (
              <p
                className="text-[10px] font-bold uppercase tracking-widest px-3 mb-2"
                style={{ color: "rgba(139, 148, 158, 0.6)" }}
              >
                {section.label}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map(({ path, label, icon }) => {
                const isActive = location.pathname === path;
                return (
                  <Link
                    key={path}
                    to={path}
                    className={`nav-link ${isActive ? "active" : ""} ${collapsed ? "justify-center px-2" : ""}`}
                    title={collapsed ? label : undefined}
                  >
                    <span className="nav-icon flex-shrink-0">{icon}</span>
                    {!collapsed && <span className="truncate">{label}</span>}
                    {!collapsed && isActive && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* ─── Bottom ─── */}
      <div className="px-3 py-4 border-t space-y-1" style={{ borderColor: "var(--sidebar-border)" }}>
        {/* User profile */}
        {user && !collapsed && (
          <div
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl mb-2"
            style={{ background: "rgba(255,255,255,0.03)" }}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #6366f1, #ec4899)" }}
            >
              {user.username[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user.username}</p>
              <p className="text-xs" style={{ color: "var(--sidebar-text)" }}>Administrator</p>
            </div>
            <span className="status-dot live flex-shrink-0" />
          </div>
        )}

        {/* Dark mode toggle */}
        <button
          onClick={toggleDark}
          className={`nav-link w-full ${collapsed ? "justify-center px-2" : ""}`}
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          <span className="nav-icon flex-shrink-0">{darkMode ? "☀️" : "🌙"}</span>
          {!collapsed && <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>}
        </button>

        {/* Sign out */}
        <button
          onClick={logout}
          className={`nav-link w-full text-left ${collapsed ? "justify-center px-2" : ""}`}
          style={{ color: "#f87171" }}
          title="Sign Out"
        >
          <span className="nav-icon flex-shrink-0" style={{ fontSize: "14px" }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ margin: "auto" }}>
              <path d="M6 14H3a1 1 0 01-1-1V3a1 1 0 011-1h3M10 11l3-3-3-3M13 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;