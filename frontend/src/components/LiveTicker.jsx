import React, { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

const LOCATIONS = ["Maharashtra", "Karnataka", "Telangana", "Tamil Nadu", "Delhi", "Gujarat", "Kerala", "West Bengal"];
const CATEGORIES = ["T-shirt", "Shirt", "Trousers", "Shoes", "Watch", "Wallet", "Socks", "Blazzer", "Perfume"];

const LiveTicker = () => {
  const [counter, setCounter] = useState(1000);

  useEffect(() => {
    const interval = setInterval(() => {
      const location = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
      const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
      const amount = Math.floor(Math.random() * 2000 + 200);
      const orderId = counter + 1;
      setCounter((c) => c + 1);

      // Emit notification event for Navbar to capture
      window.dispatchEvent(new CustomEvent("new-order", {
        detail: {
          title: `New Order #${orderId}`,
          subtitle: `${category} · ${location} · ₹${amount.toLocaleString("en-IN")}`,
        },
      }));

      toast(
        <div className="flex items-start gap-2">
          <span className="text-lg">🔔</span>
          <div>
            <p className="text-sm font-semibold text-gray-800">New Order #{orderId}</p>
            <p className="text-xs text-gray-500">{category} · {location} · ₹{amount.toLocaleString("en-IN")}</p>
          </div>
        </div>,
        {
          duration: 4000,
          style: { borderLeft: "4px solid #3b82f6", background: "#fff", color: "#111", maxWidth: "320px" },
        }
      );
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  return <Toaster position="bottom-right" />;
};

export default LiveTicker;
