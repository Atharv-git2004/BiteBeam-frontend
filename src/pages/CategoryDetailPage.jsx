import React, { useState, useEffect, useMemo, useDeferredValue, useCallback } from "react";
import { useParams, useSearchParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft, Search, X, SlidersHorizontal, Flame, Utensils, ChevronRight, ChevronDown,
} from "lucide-react";
import { useMenu, slugifyCategory } from "../context/MenuContext";
import DishCard from "../components/DishCard";
import DishDetailModal from "../components/DishDetailModal";
import SafeFoodImage from "../components/SafeFoodImage";

const DIETARY_OPTIONS = ["All", "Veg", "Non-Veg", "Egg"];
const SPICE_OPTIONS = ["All", "Mild", "Medium", "Spicy"];
const SORT_OPTIONS = [
  { id: "recommended", label: "Recommended" },
  { id: "rating", label: "Top Rated" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
];
const PAGE_SIZE = 12;

export default function CategoryDetailPage() {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { categories, dishes, loading, getCategoryBySlug, getDishesByCategory } = useMenu();

  const resolvedSlug = categorySlug || "all";
  const isAllMenu = resolvedSlug === "all";
  const activeCategoryObj = !isAllMenu ? getCategoryBySlug(resolvedSlug) : null;

  const [selectedSubCategory, setSelectedSubCategory] = useState("All");
  const [dietaryFilter, setDietaryFilter] = useState("All");
  const [spiceFilter, setSpiceFilter] = useState("All");
  const [sortBy, setSortBy] = useState("recommended");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [inspectedDish, setInspectedDish] = useState(null);

  const deferredSearch = useDeferredValue(searchQuery);

  // Reset sub-filters & pagination when changing category
  useEffect(() => {
    setSelectedSubCategory("All");
    setDietaryFilter("All");
    setSpiceFilter("All");
    setSearchQuery("");
    setVisibleCount(PAGE_SIZE);
  }, [resolvedSlug]);

  // Reset pagination when filter state changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedSubCategory, dietaryFilter, spiceFilter, sortBy, deferredSearch]);

  // Auto-open DishDetailModal if ?dish=<id> is in URL
  useEffect(() => {
    const targetDishId = searchParams.get("dish");
    if (targetDishId && dishes.length > 0) {
      const found = dishes.find(
        (d) => String(d._id || d.id) === String(targetDishId)
      );
      if (found) {
        setInspectedDish(found);
      }
    }
  }, [searchParams, dishes]);

  const closeModal = useCallback(() => {
    setInspectedDish(null);
    if (searchParams.get("dish")) {
      const next = new URLSearchParams(searchParams);
      next.delete("dish");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleViewDetails = useCallback((dish) => {
    setInspectedDish(dish);
  }, []);

  const categoryDishes = useMemo(() => {
    if (isAllMenu) return dishes;
    if (activeCategoryObj) {
      return getDishesByCategory(activeCategoryObj.slug);
    }
    return getDishesByCategory(resolvedSlug);
  }, [isAllMenu, activeCategoryObj, resolvedSlug, dishes, getDishesByCategory]);

  const subCategories = useMemo(() => {
    const set = new Set(activeCategoryObj?.subCategories || []);
    categoryDishes.forEach((d) => {
      if (d.subCategory) set.add(d.subCategory);
    });
    return ["All", ...Array.from(set)];
  }, [activeCategoryObj, categoryDishes]);

  const filteredDishes = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();

    const list = categoryDishes.filter((d) => {
      if (
        selectedSubCategory !== "All" &&
        (d.subCategory || "").toLowerCase() !== selectedSubCategory.toLowerCase()
      ) {
        return false;
      }

      if (dietaryFilter !== "All") {
        const dType = d.dietaryType || (d.isVeg ? "Veg" : "Non-Veg");
        if (dType !== dietaryFilter) return false;
      }

      if (
        spiceFilter !== "All" &&
        (d.spiceLevel || "Medium").toLowerCase() !== spiceFilter.toLowerCase()
      ) {
        return false;
      }

      if (q) {
        const haystack = [
          d.name,
          d.subCategory,
          d.style,
          d.shortDescription,
          d.description,
          d.restaurantName,
          d.category,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    }
    return [...list].sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0));
  }, [categoryDishes, selectedSubCategory, dietaryFilter, spiceFilter, deferredSearch, sortBy]);

  const visibleDishes = useMemo(
    () => filteredDishes.slice(0, visibleCount),
    [filteredDishes, visibleCount]
  );

  const remainingCount = Math.max(0, filteredDishes.length - visibleDishes.length);

  const resetFilters = useCallback(() => {
    setSelectedSubCategory("All");
    setDietaryFilter("All");
    setSpiceFilter("All");
    setSearchQuery("");
    setSortBy("recommended");
    setVisibleCount(PAGE_SIZE);
  }, []);

  const heroTitle = isAllMenu
    ? "Explore Our Full Menu"
    : activeCategoryObj?.name || resolvedSlug.replace(/-/g, " ");
  const heroSubtitle = isAllMenu
    ? "Browse all culinary categories, regional biriyanis, grilled specialties, and artisan desserts crafted fresh."
    : activeCategoryObj?.description ||
      `Explore curated ${heroTitle} selections and variants prepared by top partner kitchens.`;
  const heroImage =
    activeCategoryObj?.image ||
    "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1600&q=85";

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F2EB] pb-20">
      {/* Category Hero Banner */}
      <section className="relative overflow-hidden border-b border-white/[0.08]">
        <div className="absolute inset-0">
          <SafeFoodImage
            src={heroImage}
            alt={heroTitle}
            category={heroTitle}
            loading="eager"
            className="w-full h-full object-cover opacity-35"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, #0B0C0E 18%, rgba(11,12,14,0.85) 55%, rgba(11,12,14,0.6) 100%)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-transparent to-[#0B0C0E]/50" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
          <div className="flex items-center gap-2 text-xs text-zinc-400 mb-5">
            <Link to="/" className="hover:text-[#E2BD75] transition-colors flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
            <Link to="/menu" className="hover:text-[#E2BD75] transition-colors">
              Menu
            </Link>
            {!isAllMenu && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
                <span className="text-[#E2BD75] font-semibold capitalize">
                  {heroTitle}
                </span>
              </>
            )}
          </div>

          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8A15A]/15 border border-[#C8A15A]/35 text-[11px] font-bold uppercase tracking-widest text-[#E2BD75]">
              <Utensils className="w-3 h-3" />
              {categoryDishes.length} {categoryDishes.length === 1 ? "Dish" : "Dishes"} Available
            </span>
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F2EB] capitalize">
              {heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              {heroSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Sticky Category Switcher */}
      <div className="sticky top-16 z-30 bg-[#0F1115]/95 border-b border-white/[0.08]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hidden">
            <button
              type="button"
              onClick={() => navigate("/menu")}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                isAllMenu
                  ? "bg-[#C8A15A] text-[#0B0C0E]"
                  : "bg-white/[0.04] border border-white/10 text-zinc-300 hover:border-[#C8A15A]/40"
              }`}
            >
              All Menu ({dishes.length})
            </button>
            {categories.map((cat) => {
              const active =
                !isAllMenu &&
                (cat.slug === slugifyCategory(resolvedSlug) ||
                  cat.slug === activeCategoryObj?.slug);
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => navigate(`/category/${cat.slug}`)}
                  className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#C8A15A] text-[#0B0C0E]"
                      : "bg-white/[0.04] border border-white/10 text-zinc-300 hover:border-[#C8A15A]/40"
                  }`}
                >
                  {cat.name} ({cat.dishCount})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content & Filters */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
        {subCategories.length > 1 && (
          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C8A15A]">
              Filter by Variant / Sub-Category
            </p>
            <div className="flex flex-wrap gap-2">
              {subCategories.map((sub) => {
                const active = selectedSubCategory === sub;
                const count =
                  sub === "All"
                    ? categoryDishes.length
                    : categoryDishes.filter(
                        (d) =>
                          (d.subCategory || "").toLowerCase() === sub.toLowerCase()
                      ).length;
                return (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSelectedSubCategory(sub)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? "bg-[#C8A15A]/15 border-[#C8A15A] text-[#E2BD75]"
                        : "bg-[#14161B] border-white/10 text-zinc-300 hover:border-white/25"
                    }`}
                  >
                    {sub} <span className="opacity-70 ml-1">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Search + Dietary + Spice + Sort Bar */}
        <div className="p-4 rounded-2xl bg-[#13151A] border border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search within ${isAllMenu ? "menu" : heroTitle}...`}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] placeholder-zinc-500 focus:outline-none focus:border-[#C8A15A]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 bg-white/[0.03] border border-white/10 rounded-xl p-1">
              {DIETARY_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDietaryFilter(opt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    dietaryFilter === opt
                      ? "bg-[#C8A15A] text-[#0B0C0E]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
              <Flame className="w-3.5 h-3.5 text-[#C8A15A]" />
              <select
                value={spiceFilter}
                onChange={(e) => setSpiceFilter(e.target.value)}
                className="bg-transparent text-zinc-200 focus:outline-none cursor-pointer"
              >
                {SPICE_OPTIONS.map((s) => (
                  <option key={s} value={s} className="bg-[#13151A]">
                    Spice: {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#C8A15A]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-zinc-200 focus:outline-none cursor-pointer"
              >
                {SORT_OPTIONS.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#13151A]">
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>
            Showing <strong className="text-[#F5F2EB]">{visibleDishes.length}</strong> of{" "}
            <strong className="text-[#F5F2EB]">{filteredDishes.length}</strong>{" "}
            {filteredDishes.length === 1 ? "dish" : "dishes"}
            {selectedSubCategory !== "All" ? ` under ${selectedSubCategory}` : ""}
          </span>
          {(selectedSubCategory !== "All" ||
            dietaryFilter !== "All" ||
            spiceFilter !== "All" ||
            searchQuery) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#E2BD75] hover:underline font-semibold"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Dishes Grid (No Framer layout overhead; paginated for smooth 60fps scroll) */}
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
        ) : visibleDishes.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {visibleDishes.map((dish) => (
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
              <div className="pt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="btn-outline-gold px-7 py-3 text-xs sm:text-sm font-semibold"
                >
                  Show More Recipes ({remainingCount} remaining)
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="py-16 px-4 text-center rounded-3xl bg-[#13151A] border border-dashed border-white/15">
            <Utensils className="w-10 h-10 text-[#C8A15A] mx-auto mb-3 opacity-80" />
            <h3 className="font-editorial text-2xl font-bold text-[#F5F2EB]">
              No matching dishes found
            </h3>
            <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
              Try clearing your dietary, spice, or variant filters to view more items in{" "}
              {heroTitle}.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-gold mt-5 px-6 py-2.5 text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Dish Details Modal */}
      {inspectedDish && (
        <DishDetailModal dish={inspectedDish} onClose={closeModal} />
      )}
    </div>
  );
}
