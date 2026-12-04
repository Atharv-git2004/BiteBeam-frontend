import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Star, Clock, MapPin, ChefHat, ArrowUpRight } from "lucide-react";

export default function RestaurantCard({ restaurant }) {
  const isTrending =
    restaurant.isTrending ||
    restaurant.featured ||
    (restaurant.rating && parseFloat(restaurant.rating) >= 4.7);
  const isOpen = restaurant.isOpen !== undefined ? restaurant.isOpen : true;
  const rating = restaurant.rating || "4.6";
  const deliveryTime = restaurant.time || restaurant.deliveryTime || "25-35 mins";
  const area = restaurant.location || restaurant.area || "City Center";
  const tags = Array.isArray(restaurant.tags)
    ? restaurant.tags
    : typeof restaurant.tags === "string"
    ? restaurant.tags.split(",").map((t) => t.trim())
    : ["Multi-Cuisine"];
  const minOrder = restaurant.minOrder || 149;

  return (
    <Link
      to={`/restaurant/${restaurant._id || restaurant.id}`}
      className="block focus:outline-none h-full"
    >
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.25 }}
        className="luxury-card rounded-2xl overflow-hidden h-full flex flex-col justify-between group"
      >
        <div>
          <div className="relative h-44 w-full overflow-hidden bg-[#1B1E24]">
            {restaurant.image ? (
              <img
                src={restaurant.image}
                alt={restaurant.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-600">
                <ChefHat className="w-10 h-10" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#14161B] via-black/25 to-transparent" />

            {isTrending && (
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#C8A15A] text-[#0B0C0E] text-[10px] font-extrabold uppercase tracking-wider">
                Featured Kitchen
              </span>
            )}

            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/10 text-xs font-bold text-[#E2BD75]">
              <Star className="w-3.5 h-3.5 fill-[#E2BD75] text-[#E2BD75]" />
              {rating}
              {restaurant.reviewCount && (
                <span className="text-zinc-400 font-normal">
                  ({restaurant.reviewCount})
                </span>
              )}
            </span>
          </div>

          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-editorial text-lg font-bold text-[#F5F2EB] group-hover:text-[#E2BD75] transition-colors line-clamp-1">
                {restaurant.name}
              </h3>
              <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-[#C8A15A] shrink-0 mt-1 transition-colors" />
            </div>

            <p className="text-xs text-zinc-400 mt-1 line-clamp-1">
              {tags.slice(0, 3).join(" • ")}
            </p>

            <div className="flex items-center gap-3 mt-3 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#C8A15A]" />
                {deliveryTime}
              </span>
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-[#C8A15A] shrink-0" />
                <span className="truncate">{area}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="px-4 pb-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
          <span
            className={`px-2.5 py-0.5 rounded-full font-semibold border ${
              isOpen
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-rose-500/10 border-rose-500/30 text-rose-300"
            }`}
          >
            {isOpen ? "Open Now" : "Closed"}
          </span>
          <span className="text-zinc-400">
            Min. <strong className="text-[#F5F2EB]">₹{minOrder}</strong>
          </span>
        </div>
      </motion.div>
    </Link>
  );
}
