import React, { useState, useMemo, useDeferredValue, useCallback } from "react";
import { Link } from "react-router-dom";
import { Search, X, ArrowRight, Award, Clock, ShieldCheck, UtensilsCrossed, ChevronDown } from "lucide-react";
import HeroSection from "../components/HeroSection";
import CategoryList from "../components/CategoryList";
import DishCard from "../components/DishCard";
import DishDetailModal from "../components/DishDetailModal";
import RestaurantList from "../components/RestaurantList";
import { useMenu, slugifyCategory } from "../context/MenuContext";

const HOME_PAGE_SIZE = 8;

export default function Home() {
  const { categories, dishes, loading } = useMenu();
  const [selectedQuickTab, setSelectedQuickTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(HOME_PAGE_SIZE);
  const [inspectedDish, setInspectedDish] = useState(null);

  const deferredSearch = useDeferredValue(searchQuery);

  const handleViewDetails = useCallback((dish) => {
    setInspectedDish(dish);
  }, []);

  const handleCloseModal = useCallback(() => {
    setInspectedDish(null);
  }, []);

  const quickTabs = useMemo(() => {
    const base = [
      { label: "All", type: "all" },
      { label: "Biriyani", type: "category", slug: "biriyani" },
      { label: "Chicken Biriyani", type: "subCategory" },
      { label: "Mutton Biriyani", type: "subCategory" },
      { label: "Beef Biriyani", type: "subCategory" },
    ];
    categories
      .filter((c) => c.slug !== "biriyani")
      .slice(0, 5)
      .forEach((c) => {
        base.push({ label: c.name, type: "category", slug: c.slug });
      });
    return base;
  }, [categories]);

  const filteredDishes = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const activeTabObj = quickTabs.find((t) => t.label === selectedQuickTab);

    return dishes.filter((dish) => {
      if (activeTabObj && activeTabObj.type === "category") {
        const matchesCat =
          slugifyCategory(dish.category) === activeTabObj.slug ||
          dish.category.toLowerCase() === activeTabObj.label.toLowerCase();
        if (!matchesCat) return false;
      } else if (activeTabObj && activeTabObj.type === "subCategory") {
        if (
          (dish.subCategory || "").toLowerCase() !==
          activeTabObj.label.toLowerCase()
        ) {
          return false;
        }
      }

      if (q) {
        const text = [
          dish.name,
          dish.category,
          dish.subCategory,
          dish.restaurantName,
          dish.style,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [dishes, quickTabs, selectedQuickTab, deferredSearch]);

  const displayedDishes = useMemo(
    () => filteredDishes.slice(0, visibleCount),
    [filteredDishes, visibleCount]
  );

  const remainingCount = Math.max(0, filteredDishes.length - displayedDishes.length);

  return (
    <div className="bg-[#0B0C0E] text-[#F5F2EB] min-h-screen">
      {/* Editorial Hero */}
      <HeroSection />

      {/* Expanded Featured Categories */}
      <CategoryList />

      {/* Curated Menu Explorer on Home */}
      <section className="py-14 sm:py-16 bg-[#0B0C0E] border-b border-white/[0.06]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C8A15A] mb-1.5">
                Signature Creations
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-bold text-[#F5F2EB]">
                Curated Dishes &amp; Biriyani Showcase
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                Filter by Biriyani variants or culinary categories, or click Recipe for full cooking instructions
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(HOME_PAGE_SIZE);
                  }}
                  placeholder="Search dishes or styles..."
                  className="w-full pl-9 pr-8 py-2.5 rounded-full bg-white/[0.04] border border-white/10 text-xs sm:text-sm text-[#F5F2EB] placeholder-zinc-500 focus:outline-none focus:border-[#C8A15A]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <Link to="/menu" className="btn-outline-gold px-4 py-2.5 text-xs">
                Full Menu
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Quick Category & Biriyani Variant Chips */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hidden pb-2 mb-7">
            {quickTabs.map((tab) => {
              const active = selectedQuickTab === tab.label;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => {
                    setSelectedQuickTab(tab.label);
                    setVisibleCount(HOME_PAGE_SIZE);
                  }}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                    active
                      ? "bg-[#C8A15A] border-[#C8A15A] text-[#0B0C0E]"
                      : "bg-[#14161B] border-white/10 text-zinc-300 hover:border-[#C8A15A]/40"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Dishes Grid */}
          {loading && dishes.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-2xl bg-[#14161B] border border-white/[0.07] overflow-hidden"
                >
                  <div className="h-48 skeleton" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 skeleton rounded w-3/4" />
                    <div className="h-3 skeleton rounded w-1/2" />
                    <div className="h-8 skeleton rounded w-full mt-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : displayedDishes.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {displayedDishes.map((dish) => (
                  <DishCard
                    key={dish._id || dish.id}
                    dish={dish}
                    restaurantId={dish.restaurantId}
                    restaurantName={dish.restaurantName}
                    onViewDetails={handleViewDetails}
                  />
                ))}
              </div>

              {remainingCount > 0 && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + HOME_PAGE_SIZE)}
                    className="btn-outline-gold px-7 py-3 text-xs sm:text-sm font-semibold"
                  >
                    Show More Dishes ({remainingCount} remaining)
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="py-16 text-center rounded-2xl bg-[#14161B] border border-dashed border-white/10">
              <UtensilsCrossed className="w-9 h-9 text-[#C8A15A] mx-auto mb-3 opacity-80" />
              <p className="font-editorial text-xl font-bold text-[#F5F2EB]">
                No matching dishes found
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedQuickTab("All");
                  setSearchQuery("");
                }}
                className="btn-gold mt-4 px-5 py-2 text-xs"
              >
                Show All Dishes
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Partner Kitchens */}
      <RestaurantList />

      {/* Culinary Standards Section */}
      <section className="py-14 bg-[#0B0C0E]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Award,
                title: "Curated Partner Kitchens",
                desc: "Every kitchen is hand-selected for authentic technique, hygiene, and elevated culinary execution.",
              },
              {
                icon: Clock,
                title: "Priority Dispatch & Live GPS",
                desc: "Real-time route tracking from the moment your dum pot is sealed until arrival at your door.",
              },
              {
                icon: ShieldCheck,
                title: "Temperature-Locked Packaging",
                desc: "Insulated tamper-evident vessels engineered to preserve aroma, crispness, and serving warmth.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-[#13151A] border border-white/[0.08] space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#C8A15A]/15 border border-[#C8A15A]/30 flex items-center justify-center text-[#E2BD75]">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-editorial text-lg font-bold text-[#F5F2EB]">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dish & Recipe Details Modal */}
      {inspectedDish && (
        <DishDetailModal dish={inspectedDish} onClose={handleCloseModal} />
      )}
    </div>
  );
}
