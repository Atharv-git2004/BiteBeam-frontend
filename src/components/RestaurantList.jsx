import React from "react";
import { Link } from "react-router-dom";
import { SearchX, Utensils, ChevronRight } from "lucide-react";
import RestaurantCard from "./RestaurantCard";
import { useMenu } from "../context/MenuContext";

function RestaurantSkeleton() {
  return (
    <div className="rounded-2xl bg-[#14161B] border border-white/[0.07] overflow-hidden">
      <div className="h-44 skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-4 skeleton rounded w-2/3" />
        <div className="h-3 skeleton rounded w-1/2" />
        <div className="h-3 skeleton rounded w-3/4 mt-2" />
      </div>
    </div>
  );
}

function RestaurantList({ activeCategory }) {
  const { restaurants, loading } = useMenu();

  const filtered = activeCategory
    ? restaurants.filter((r) => {
        const tags = Array.isArray(r.tags)
          ? r.tags
          : typeof r.tags === "string"
          ? r.tags.split(",")
          : [];
        return tags.some((t) =>
          t.trim().toLowerCase().includes(activeCategory.toLowerCase())
        );
      })
    : restaurants;

  return (
    <section
      id="restaurants"
      className="py-14 sm:py-16 bg-[#0F1115] border-b border-white/[0.06]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C8A15A] mb-1.5">
              Partner Kitchens
            </p>
            <div className="flex items-center gap-2.5">
              <Utensils className="w-5 h-5 text-[#C8A15A]" />
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#F5F2EB]">
                Top Culinary Kitchens
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              {activeCategory
                ? `Kitchens specializing in ${activeCategory}`
                : "Handpicked local kitchens crafted for elevated dining at home"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-zinc-400 bg-white/[0.04] border border-white/10 px-3 py-1.5 rounded-full">
              {loading ? "..." : `${filtered.length} Kitchens`}
            </span>
            <Link
              to="/menu"
              className="btn-outline-gold px-4 py-1.5 text-xs font-semibold"
            >
              Explore Menu
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <RestaurantSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((r) => (
              <RestaurantCard key={r._id || r.id} restaurant={r} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center rounded-2xl bg-[#14161B] border border-dashed border-white/10">
            <SearchX className="w-10 h-10 text-[#C8A15A] mb-3" />
            <h3 className="font-editorial text-xl font-bold text-[#F5F2EB]">
              No matching kitchens
            </h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-xs">
              No kitchens found for "{activeCategory}". Try exploring another category.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default React.memo(RestaurantList);
