import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home, Utensils, ClipboardList, ShoppingBag,
  User, ChefHat, Truck, Shield,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function BottomNav() {
  const location = useLocation();
  const { totalItems } = useCart();
  const { user, isAuthenticated } = useAuth();

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const portalTab =
    isAuthenticated && user?.role === "seller"
      ? { label: "Seller", path: "/seller", icon: ChefHat }
      : isAuthenticated && user?.role === "delivery"
      ? { label: "Rides", path: "/delivery/dashboard", icon: Truck }
      : isAuthenticated && user?.role === "admin"
      ? { label: "Admin", path: "/admin", icon: Shield }
      : { label: "Account", path: isAuthenticated ? "/orders" : "/login", icon: User };

  const tabs = [
    { label: "Home", path: "/", icon: Home },
    { label: "Menu", path: "/menu", icon: Utensils },
    { label: "Orders", path: "/orders", icon: ClipboardList },
    {
      label: "Cart",
      path: "/cart",
      icon: ShoppingBag,
      badge: totalItems > 0 ? totalItems : null,
    },
    portalTab,
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[#0B0C0E]/95 backdrop-blur-xl border-t border-white/10"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.path);
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className="relative flex flex-col items-center justify-center gap-1 flex-1 h-full"
            >
              {active && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-[#C8A15A]" />
              )}
              <span className="relative">
                <Icon
                  className={`w-5 h-5 transition-colors ${
                    active ? "text-[#E2BD75]" : "text-zinc-500"
                  }`}
                />
                {tab.badge && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#C8A15A] text-[#0B0C0E] text-[9px] font-extrabold flex items-center justify-center">
                    {tab.badge > 9 ? "9+" : tab.badge}
                  </span>
                )}
              </span>
              <span
                className={`text-[10px] font-semibold ${
                  active ? "text-[#E2BD75]" : "text-zinc-500"
                }`}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
