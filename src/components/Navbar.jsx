import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useLocation } from "react-router-dom";

const PAGE_TITLES = {
  "/": "Dashboard",
  "/products": "Products",
  "/customers": "Customers",
  "/orders": "Orders History",
  "/analytics": "Analytics",
  "/map": "Geospatial Map",
  "/insights": "Deep Insights",
};

const Navbar = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [time, setTime] = useState(new Date());
  const ref = useRef(null);

  const pageTitle = PAGE_TITLES[location.pathname] || "Dashboard";

  useEffect(() => {
    const handler = (e) => {
      setNotifications((prev) => [e.detail, ...prev].slice(0, 20));
      setUnread((n) => n + 1);
    };
    window.addEventListener("new-order", handler);
    return () => window.removeEventListener("new-order", handler);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const timeStr = time.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
  const dateStr = time.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });

  return (
    <header
      className="glass-panel sticky top-0 z-40 flex-shrink-0"
      style={{ height: "60px" }}
    >
      <div className="flex items-center justify-between h-full px-6">
        {/* Left: Page title & breadcrumb */}
        <div className="flex items-center gap-3">
          <div>
            <h2
              className="text-base font-bold leading-tight"
              style={{ color: "inherit" }}
            >
              {pageTitle}
            </h2>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:block">
              {dateStr} · {timeStr}
            </p>
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2">
          {/* Live indicator */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-emerald-600 dark:text-emerald-400"
            style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}
          >
            <span className="status-dot live" />
            Live
          </div>

          {/* Notifications */}
          <div className="relative" ref={ref}>
            <button
              id="notifications-btn"
              onClick={() => { setOpen(!open); setUnread(0); }}
              className="relative w-9 h-9 flex items-center justify-center rounded-xl transition-all hover:bg-slate-100 dark:hover:bg-white/5"
              aria-label="Notifications"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="text-slate-600 dark:text-slate-400">
                <path d="M9 1.5a5.25 5.25 0 00-5.25 5.25v2.25L2.25 11.25h13.5L14.25 9V6.75A5.25 5.25 0 009 1.5zM7.5 14.25a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {unread > 0 && <span className="notification-badge">{unread > 9 ? "9+" : unread}</span>}
            </button>

            {open && (
              <div
                className="absolute right-0 top-12 w-80 rounded-2xl shadow-2xl z-50 overflow-hidden animate-fade-in-up"
                style={{
                  background: "white",
                  border: "1px solid rgba(148,163,184,0.15)",
                  boxShadow: "0 24px 64px rgba(0,0,0,0.15)"
                }}
              >
                <div className="dark:bg-[#161b22] dark:border-white/6">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-white/6 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="status-dot live" />
                      <span className="text-sm font-semibold dark:text-white">Live Orders</span>
                    </div>
                    <span className="badge badge-indigo">{notifications.length} events</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-50 dark:divide-white/4">
                    {notifications.length === 0 ? (
                      <div className="py-10 text-center">
                        <p className="text-2xl mb-2">🔔</p>
                        <p className="text-sm text-slate-400">No live events yet</p>
                      </div>
                    ) : (
                      notifications.map((n, i) => (
                        <div key={i} className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/3 transition-colors">
                          <p className="text-sm font-medium dark:text-white">{n.title}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{n.subtitle}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="w-px h-6 bg-slate-200 dark:bg-white/8 mx-1" />

          {/* User avatar */}
          {user && (
            <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-all cursor-default">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #6366f1, #ec4899)" }}
              >
                {user.username[0].toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold leading-tight dark:text-white">{user.username}</p>
                <p className="text-[11px] text-slate-400">Admin</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;