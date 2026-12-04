import React, { useState, useEffect, useRef, useDeferredValue, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ShoppingBag, User, Menu, X, ChevronDown,
  LogOut, ChefHat, Truck, Shield, ClipboardList, UtensilsCrossed, ArrowRight,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useMenu } from "../context/MenuContext";
import SafeFoodImage from "./SafeFoodImage";

export default function Navbar() {
  const { totalItems } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const { dishes, categories, restaurants } = useMenu();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userDropOpen, setUserDropOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartBump, setCartBump] = useState(false);

  const prevItems = useRef(totalItems);
  const dropRef = useRef(null);
  const searchRef = useRef(null);
  const scrolledRef = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Throttled scroll detection using requestAnimationFrame
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const next = window.scrollY > 12;
        if (next !== scrolledRef.current) {
          scrolledRef.current = next;
          setIsScrolled(next);
        }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (totalItems > prevItems.current) {
      setCartBump(true);
      const t = setTimeout(() => setCartBump(false), 450);
      return () => clearTimeout(t);
    }
    prevItems.current = totalItems;
  }, [totalItems]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setUserDropOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setUserDropOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  const rolePortal =
    isAuthenticated && user?.role === "seller"
      ? { label: "Seller Portal", to: "/seller", icon: ChefHat }
      : isAuthenticated && user?.role === "delivery"
      ? { label: "Delivery Hub", to: "/delivery/dashboard", icon: Truck }
      : isAuthenticated && user?.role === "admin"
      ? { label: "Admin", to: "/admin", icon: Shield }
      : null;

  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Menu", to: "/menu" },
    { label: "Biriyani", to: "/category/biriyani" },
    { label: "Orders", to: "/orders" },
    ...(rolePortal ? [{ label: rolePortal.label, to: rolePortal.to }] : []),
  ];

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const deferredSearchQuery = useDeferredValue(searchQuery);
  const q = deferredSearchQuery.trim().toLowerCase();

  const { matchedCategories, matchedDishes, matchedRestaurants } = useMemo(() => {
    if (!q) {
      return { matchedCategories: [], matchedDishes: [], matchedRestaurants: [] };
    }
    return {
      matchedCategories: categories
        .filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.subCategories?.some((s) => s.toLowerCase().includes(q))
        )
        .slice(0, 3),
      matchedDishes: dishes
        .filter(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.category.toLowerCase().includes(q) ||
            (d.subCategory || "").toLowerCase().includes(q)
        )
        .slice(0, 5),
      matchedRestaurants: restaurants
        .filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            (r.tags || []).some((t) => t.toLowerCase().includes(q))
        )
        .slice(0, 3),
    };
  }, [q, categories, dishes, restaurants]);

  const handleLogout = () => {
    logout();
    setUserDropOpen(false);
    navigate("/");
  };

  const avatarChar = user?.name?.[0]?.toUpperCase() || "U";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-[#0B0C0E]/95 backdrop-blur-xl border-b border-white/10 shadow-2xl shadow-black/60"
            : "bg-[#0B0C0E]/85 backdrop-blur-md border-b border-white/[0.06]"
        }`}
      >
        <div className="max-w-[1440px] mx-auto h-16 px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-8 h-8 rounded-lg bg-[#C8A15A]/15 border border-[#C8A15A]/40 flex items-center justify-center text-[#E2BD75] group-hover:bg-[#C8A15A] group-hover:text-[#0B0C0E] transition-colors">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <span className="font-editorial text-xl sm:text-2xl font-bold tracking-tight text-gradient-gold">
              BiteBeam
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative text-sm font-medium transition-colors py-1 ${
                    active
                      ? "text-[#E2BD75]"
                      : "text-zinc-300 hover:text-[#E2BD75]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-gold-underline"
                      className="absolute -bottom-1 left-0 right-0 h-[2px] rounded-full bg-[#C8A15A]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Search, Account, Cart, CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Search Dropdown Trigger */}
            <div className="relative" ref={searchRef}>
              <div className="hidden md:flex items-center relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search Biriyani, dishes..."
                  className="w-48 xl:w-64 pl-9 pr-8 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-xs text-[#F5F2EB] placeholder-zinc-500 focus:outline-none focus:border-[#C8A15A]/60 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 text-zinc-400 hover:text-white"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                onClick={() => setSearchOpen((o) => !o)}
                className="md:hidden w-9 h-9 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-[#E2BD75]"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Search Results Popover */}
              <AnimatePresence>
                {searchOpen && (q.length > 0 || window.innerWidth < 768) && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="fixed md:absolute left-4 right-4 md:left-auto md:right-0 top-16 md:top-full md:mt-2.5 md:w-96 rounded-2xl bg-[#14161B] border border-white/10 shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-3 md:hidden border-b border-white/10">
                      <div className="relative">
                        <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search Biriyani, Chicken, Kitchens..."
                          autoFocus
                          className="w-full pl-9 pr-8 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]/60"
                        />
                      </div>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-white/[0.06]">
                      {!q ? (
                        <div className="p-4">
                          <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-semibold mb-2">
                            Popular Categories
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {categories.slice(0, 6).map((cat) => (
                              <Link
                                key={cat.slug}
                                to={`/category/${cat.slug}`}
                                onClick={() => setSearchOpen(false)}
                                className="text-xs px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-[#C8A15A]/20 border border-white/10 text-zinc-200 hover:text-[#E2BD75] transition"
                              >
                                {cat.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : matchedCategories.length === 0 &&
                        matchedDishes.length === 0 &&
                        matchedRestaurants.length === 0 ? (
                        <div className="p-6 text-center text-sm text-zinc-400">
                          No dishes or categories match "{searchQuery}".
                        </div>
                      ) : (
                        <>
                          {matchedCategories.length > 0 && (
                            <div className="p-2">
                              <p className="px-2 py-1 text-[10px] uppercase tracking-widest text-[#C8A15A] font-semibold">
                                Categories
                              </p>
                              {matchedCategories.map((cat) => (
                                <Link
                                  key={cat.slug}
                                  to={`/category/${cat.slug}`}
                                  onClick={() => setSearchOpen(false)}
                                  className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/[0.05] transition"
                                >
                                  <div>
                                    <p className="text-sm font-semibold text-[#F5F2EB]">
                                      {cat.name}
                                    </p>
                                    <p className="text-xs text-zinc-400">
                                      {cat.dishCount} items available
                                    </p>
                                  </div>
                                  <ArrowRight className="w-4 h-4 text-[#C8A15A]" />
                                </Link>
                              ))}
                            </div>
                          )}

                          {matchedDishes.length > 0 && (
                            <div className="p-2">
                              <p className="px-2 py-1 text-[10px] uppercase tracking-widest text-[#C8A15A] font-semibold">
                                Dishes
                              </p>
                              {matchedDishes.map((dish) => (
                                <Link
                                  key={dish._id || dish.id}
                                  to={`/category/${dish.categorySlug || "all"}?dish=${encodeURIComponent(
                                    dish._id || dish.id
                                  )}`}
                                  onClick={() => setSearchOpen(false)}
                                  className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-white/[0.05] transition"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <SafeFoodImage
                                      src={dish.image}
                                      alt={dish.name}
                                      category={dish.category}
                                      className="w-9 h-9 rounded-lg object-cover shrink-0 bg-zinc-800"
                                    />
                                    <div className="min-w-0">
                                      <p className="text-sm font-medium text-[#F5F2EB] truncate">
                                        {dish.name}
                                      </p>
                                      <p className="text-xs text-zinc-400 truncate">
                                        {dish.category}
                                        {dish.subCategory ? ` • ${dish.subCategory}` : ""}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="text-xs font-bold text-[#E2BD75] shrink-0">
                                    ₹{dish.price}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          )}

                          {matchedRestaurants.length > 0 && (
                            <div className="p-2">
                              <p className="px-2 py-1 text-[10px] uppercase tracking-widest text-[#C8A15A] font-semibold">
                                Kitchens
                              </p>
                              {matchedRestaurants.map((rest) => (
                                <Link
                                  key={rest._id || rest.id}
                                  to={`/restaurant/${rest._id || rest.id}`}
                                  onClick={() => setSearchOpen(false)}
                                  className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white/[0.05] transition"
                                >
                                  <span className="text-sm font-medium text-[#F5F2EB]">
                                    {rest.name}
                                  </span>
                                  <span className="text-xs text-zinc-400">
                                    {rest.location}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Account */}
            {isAuthenticated ? (
              <div className="relative" ref={dropRef}>
                <button
                  onClick={() => setUserDropOpen((o) => !o)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 transition"
                >
                  <span className="w-6 h-6 rounded-full bg-[#C8A15A] text-[#0B0C0E] flex items-center justify-center text-xs font-bold">
                    {avatarChar}
                  </span>
                  <span className="hidden sm:inline text-xs font-medium text-[#F5F2EB] max-w-[90px] truncate">
                    {user?.name?.split(" ")[0] || "Account"}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                </button>

                <AnimatePresence>
                  {userDropOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      className="absolute right-0 mt-2.5 w-56 rounded-2xl bg-[#14161B] border border-white/10 shadow-2xl overflow-hidden z-50"
                    >
                      <div className="px-4 py-3 border-b border-white/[0.08] bg-white/[0.02]">
                        <p className="text-sm font-semibold text-[#F5F2EB] truncate">
                          {user?.name}
                        </p>
                        <p className="text-[11px] uppercase tracking-wider font-bold text-[#C8A15A]">
                          {user?.role || "customer"}
                        </p>
                      </div>
                      <div className="p-1.5 space-y-0.5">
                        <Link
                          to="/orders"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-zinc-300 hover:text-white hover:bg-white/[0.05]"
                        >
                          <ClipboardList className="w-4 h-4 text-[#C8A15A]" />
                          My Orders
                        </Link>
                        {rolePortal && (
                          <Link
                            to={rolePortal.to}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#E2BD75] hover:bg-[#C8A15A]/10 font-medium"
                          >
                            <rolePortal.icon className="w-4 h-4" />
                            {rolePortal.label}
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10 text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="w-9 h-9 sm:w-auto sm:px-3.5 sm:py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 flex items-center justify-center gap-1.5 text-zinc-200 hover:text-[#E2BD75] text-xs font-medium transition"
                title="Account / Sign In"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Sign In</span>
              </Link>
            )}

            {/* Cart Button */}
            <Link to="/cart">
              <motion.div
                animate={cartBump ? { scale: [1, 1.25, 1] } : {}}
                className="relative w-9 h-9 rounded-full bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 flex items-center justify-center text-zinc-200 hover:text-[#E2BD75] transition"
                aria-label="Cart"
              >
                <ShoppingBag className="w-4 h-4" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C8A15A] text-[#0B0C0E] text-[10px] font-extrabold flex items-center justify-center shadow">
                    {totalItems > 9 ? "9+" : totalItems}
                  </span>
                )}
              </motion.div>
            </Link>

            {/* Primary Pill CTA matching reference screenshot */}
            <Link to="/menu" className="hidden sm:inline-flex">
              <span className="btn-gold px-4 py-2 text-xs font-bold tracking-wide">
                Order Online
              </span>
            </Link>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden w-9 h-9 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-200"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-[#111317] border-t border-white/10 overflow-hidden"
            >
              <div className="px-4 py-4 space-y-1">
                {navLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      isActive(item.to)
                        ? "bg-[#C8A15A]/15 text-[#E2BD75]"
                        : "text-zinc-300 hover:bg-white/[0.04]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                {!isAuthenticated && (
                  <div className="pt-3 flex gap-2">
                    <Link
                      to="/login"
                      className="flex-1 text-center py-2.5 rounded-xl border border-white/10 text-sm font-semibold text-zinc-200"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className="flex-1 text-center py-2.5 rounded-xl btn-gold text-sm"
                    >
                      Join BiteBeam
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <div className="h-16" />
    </>
  );
}
