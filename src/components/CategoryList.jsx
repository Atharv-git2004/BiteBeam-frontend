import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowRight, Grid3X3, Layers } from "lucide-react";
import { useMenu } from "../context/MenuContext";

export default function CategoryList({ onSelectCategory }) {
  const { categories } = useMenu();
  const [showAllGrid, setShowAllGrid] = useState(false);
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  const handleCategoryClick = (cat) => {
    if (onSelectCategory) {
      onSelectCategory(cat);
    } else {
      navigate(`/category/${cat.slug}`);
    }
  };

  const scrollByOffset = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 320, behavior: "smooth" });
  };

  return (
    <section
      id="featured-categories"
      className="py-14 sm:py-16 bg-[#0B0C0E] border-b border-white/[0.06]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C8A15A] mb-1.5">
              Curated Collections
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-bold text-[#F5F2EB]">
              Featured Categories
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Click any category to explore variants, styles, and signature dishes
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {!showAllGrid && (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollByOffset(-1)}
                  className="w-9 h-9 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-[#E2BD75] transition"
                  aria-label="Scroll categories left"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByOffset(1)}
                  className="w-9 h-9 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-[#E2BD75] transition"
                  aria-label="Scroll categories right"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowAllGrid((prev) => !prev)}
              className="btn-outline-gold px-4 py-2 text-xs font-semibold"
            >
              {showAllGrid ? (
                <>
                  <Layers className="w-3.5 h-3.5" />
                  Carousel View
                </>
              ) : (
                <>
                  <Grid3X3 className="w-3.5 h-3.5" />
                  View All Categories ({categories.length})
                </>
              )}
            </button>
          </div>
        </div>

        {/* Category Cards: Horizontal Carousel OR Expanded Responsive Grid */}
        {showAllGrid ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {categories.map((cat, idx) => (
              <CategoryCard
                key={cat.slug}
                cat={cat}
                index={idx}
                onClick={() => handleCategoryClick(cat)}
              />
            ))}
          </div>
        ) : (
          <div className="relative">
            <div
              ref={scrollRef}
              className="flex gap-5 overflow-x-auto scrollbar-hidden pb-2 snap-x snap-mandatory"
            >
              {categories.map((cat, idx) => (
                <div
                  key={cat.slug}
                  className="min-w-[260px] sm:min-w-[290px] lg:min-w-[300px] snap-start flex-shrink-0"
                >
                  <CategoryCard
                    cat={cat}
                    index={idx}
                    onClick={() => handleCategoryClick(cat)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function CategoryCard({ cat, index, onClick }) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.25) }}
      onClick={onClick}
      className="luxury-card w-full rounded-2xl overflow-hidden text-left group flex flex-col"
    >
      {/* Food Photography matching reference aesthetic */}
      <div className="relative h-44 w-full overflow-hidden bg-[#1B1E24]">
        <img
          src={cat.image}
          alt={cat.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14161B] via-black/25 to-transparent" />

        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-[#E2BD75]">
          {cat.dishCount || 0} {cat.dishCount === 1 ? "Dish" : "Dishes"}
        </span>
      </div>

      {/* Text Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-editorial text-lg font-bold text-[#F5F2EB] group-hover:text-[#E2BD75] transition-colors">
            {cat.name}
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">
            {cat.subtitle}
          </p>

          {/* Sub-category preview tags */}
          {cat.subCategories?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {cat.subCategories.slice(0, 3).map((sub) => (
                <span
                  key={sub}
                  className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-300"
                >
                  {sub}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-[#C8A15A]">
          <span>Explore {cat.name}</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </motion.button>
  );
}
