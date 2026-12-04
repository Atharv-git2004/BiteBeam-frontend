import React, { useState, useEffect, useRef } from "react";
import { Search, Star, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { useMenu } from "../context/MenuContext";

const SearchBar = ({ variant = "hero" }) => {
  const { restaurants, dishes, categories } = useMenu();
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleQueryChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    setShowResults(value.length > 0);
  };

  const handleResultClick = () => {
    setShowResults(false);
    setQuery("");
  };

  const isHero = variant === "hero";
  const containerClass = isHero ? "w-full max-w-xl relative" : "w-64 relative";
  const inputClass = isHero
    ? "w-full bg-[#14161B] border border-white/15 shadow-2xl py-4 pl-12 pr-6 text-sm sm:text-base rounded-full text-[#F5F2EB] placeholder-zinc-500 focus:outline-none focus:border-[#C8A15A]"
    : "w-full bg-white/[0.05] border border-white/10 py-2 pl-10 pr-4 text-sm rounded-full text-[#F5F2EB] placeholder-zinc-500 focus:outline-none focus:border-[#C8A15A]";

  const iconClass = isHero
    ? "absolute left-4 top-1/2 -translate-y-1/2 text-[#C8A15A] w-5 h-5"
    : "absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4";

  const searchQuery = query.toLowerCase().trim();

  const filteredCategories = categories
    .filter(
      (c) =>
        c.name.toLowerCase().includes(searchQuery) ||
        (c.subCategories || []).some((s) => s.toLowerCase().includes(searchQuery))
    )
    .slice(0, 3);

  const filteredRestaurants = restaurants
    .filter(
      (r) =>
        r.name.toLowerCase().includes(searchQuery) ||
        (r.tags || []).some((tag) => tag.toLowerCase().includes(searchQuery))
    )
    .slice(0, 3);

  const filteredDishes = dishes
    .filter(
      (d) =>
        d.name.toLowerCase().includes(searchQuery) ||
        d.category.toLowerCase().includes(searchQuery) ||
        (d.subCategory || "").toLowerCase().includes(searchQuery)
    )
    .slice(0, 5);

  const hasResults =
    filteredCategories.length > 0 ||
    filteredRestaurants.length > 0 ||
    filteredDishes.length > 0;

  return (
    <div className={containerClass} ref={dropdownRef}>
      <div className="relative">
        <Search className={iconClass} />
        <input
          type="text"
          value={query}
          onChange={handleQueryChange}
          onFocus={() => {
            if (query.length > 0) setShowResults(true);
          }}
          placeholder="Search Biriyani, Chicken, Mutton, Kitchens..."
          className={inputClass}
        />
      </div>

      {showResults && query && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#14161B] rounded-2xl shadow-2xl overflow-hidden z-50 max-h-80 overflow-y-auto border border-white/10">
          {!hasResults ? (
            <div className="p-6 text-center text-zinc-400 text-sm">
              No results found for "{query}"
            </div>
          ) : (
            <div className="py-2 divide-y divide-white/[0.06]">
              {filteredCategories.length > 0 && (
                <div className="py-1">
                  <div className="px-4 py-1.5 text-[10px] font-semibold text-[#C8A15A] uppercase tracking-wider">
                    Categories
                  </div>
                  {filteredCategories.map((cat) => (
                    <Link
                      key={cat.slug}
                      to={`/category/${cat.slug}`}
                      onClick={handleResultClick}
                      className="flex items-center justify-between px-4 py-2.5 hover:bg-white/[0.04] transition-colors"
                    >
                      <span className="font-medium text-sm text-[#F5F2EB]">
                        {cat.name}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {cat.dishCount} items
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              {filteredDishes.length > 0 && (
                <div className="py-1">
                  <div className="px-4 py-1.5 text-[10px] font-semibold text-[#C8A15A] uppercase tracking-wider">
                    Dishes
                  </div>
                  {filteredDishes.map((dish) => (
                    <Link
                      key={dish._id || dish.id}
                      to={`/category/${dish.categorySlug || "all"}?dish=${encodeURIComponent(
                        dish._id || dish.id
                      )}`}
                      onClick={handleResultClick}
                      className="flex items-center justify-between px-4 py-2.5 hover:bg-white/[0.04] transition-colors"
                    >
                      <div>
                        <span className="font-medium text-sm text-[#F5F2EB] block">
                          {dish.name}
                        </span>
                        <span className="text-xs text-zinc-400">
                          {dish.category}
                          {dish.subCategory ? ` • ${dish.subCategory}` : ""}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#E2BD75]">
                        ₹{dish.price}
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              {filteredRestaurants.length > 0 && (
                <div className="py-1">
                  <div className="px-4 py-1.5 text-[10px] font-semibold text-[#C8A15A] uppercase tracking-wider">
                    Kitchens
                  </div>
                  {filteredRestaurants.map((restaurant) => (
                    <Link
                      key={restaurant._id || restaurant.id}
                      to={`/restaurant/${restaurant._id || restaurant.id}`}
                      onClick={handleResultClick}
                      className="flex flex-col px-4 py-2.5 hover:bg-white/[0.04] transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-sm text-[#F5F2EB]">
                          {restaurant.name}
                        </span>
                        <div className="flex items-center gap-1 text-xs font-medium text-[#E2BD75]">
                          <Star className="w-3 h-3 fill-current" />
                          {restaurant.rating}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-zinc-400 mt-0.5">
                        <span className="truncate">
                          {(restaurant.tags || []).join(", ")}
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          <Clock className="w-3 h-3" />
                          {restaurant.time}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
