import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart, Star, Plus, Minus, Zap, Clock, Flame, BookOpen, Store,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import SafeFoodImage from "./SafeFoodImage";

function DishCard({ dish, restaurantId, restaurantName, onViewDetails }) {
  const navigate = useNavigate();
  const { addItem, getItemQuantity, updateQuantity, removeItem } = useCart();
  const [liked, setLiked] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);

  const dishKey = String(dish._id || dish.id);
  const qty = getItemQuantity(dishKey);
  const resolvedRestId = restaurantId || dish.restaurantId || dish.restaurant?._id;
  const resolvedRestName =
    restaurantName || dish.restaurantName || dish.restaurant?.name || "BiteBeam Kitchen";
  const isAvailable = dish.isAvailable !== false;

  const dietary = dish.dietaryType || (dish.isVeg ? "Veg" : "Non-Veg");
  const dietaryDot =
    dietary === "Veg"
      ? "bg-emerald-400"
      : dietary === "Egg"
      ? "bg-amber-400"
      : "bg-rose-500";
  const dietaryBorder =
    dietary === "Veg"
      ? "border-emerald-500/40"
      : dietary === "Egg"
      ? "border-amber-500/40"
      : "border-rose-500/40";

  const triggerFlash = useCallback(() => {
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 280);
  }, []);

  const handleAdd = useCallback(
    (e) => {
      e.stopPropagation();
      if (!isAvailable) return;
      addItem(dish, resolvedRestId, resolvedRestName);
      triggerFlash();
    },
    [isAvailable, addItem, dish, resolvedRestId, resolvedRestName, triggerFlash]
  );

  const handleBuyNow = useCallback(
    (e) => {
      e.stopPropagation();
      if (!isAvailable) return;
      if (qty === 0) {
        addItem(dish, resolvedRestId, resolvedRestName);
      }
      navigate("/cart");
    },
    [isAvailable, qty, addItem, dish, resolvedRestId, resolvedRestName, navigate]
  );

  const handleCardClick = useCallback(() => {
    onViewDetails?.(dish);
  }, [onViewDetails, dish]);

  return (
    <div
      onClick={handleCardClick}
      className={`luxury-card card-contain rounded-2xl overflow-hidden flex flex-col justify-between relative group ${
        onViewDetails ? "cursor-pointer" : ""
      }`}
    >
      {/* Fixed-height image container to prevent layout shift */}
      <div className="relative h-48 w-full overflow-hidden bg-[#1B1E24]">
        <SafeFoodImage
          src={dish.image}
          alt={dish.name}
          category={dish.category}
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            !isAvailable ? "grayscale opacity-50" : ""
          }`}
        />

        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#14161B] via-[#14161B]/40 to-transparent pointer-events-none" />

        {!isAvailable && (
          <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
            <span className="px-3.5 py-1.5 rounded-full bg-black/85 border border-rose-500/40 text-rose-300 text-xs font-bold uppercase tracking-wider">
              Sold Out
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 max-w-[78%]">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 border ${dietaryBorder} text-[11px] font-semibold text-[#F5F2EB]`}
          >
            <span className={`w-2 h-2 rounded-full ${dietaryDot}`} />
            {dietary}
          </span>
          {dish.isBestseller && (
            <span className="px-2.5 py-1 rounded-full bg-[#C8A15A] text-[#0B0C0E] text-[10px] font-extrabold uppercase tracking-wide">
              Signature
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setLiked((l) => !l);
          }}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/75 border border-white/15 flex items-center justify-center text-zinc-200 hover:border-[#C8A15A]/50 transition-colors"
          aria-label="Save favorite"
        >
          <Heart
            className="w-4 h-4"
            fill={liked ? "#C8A15A" : "none"}
            stroke={liked ? "#C8A15A" : "currentColor"}
          />
        </button>

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/80 border border-white/10 text-[#E2BD75]">
            <Star className="w-3 h-3 fill-[#E2BD75] text-[#E2BD75]" />
            {dish.rating || "4.7"}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/80 border border-white/10 text-zinc-200">
            <Clock className="w-3 h-3 text-[#C8A15A]" />
            {dish.prepTime || "15 mins"}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#C8A15A] mb-1">
            <span>{dish.subCategory || dish.category}</span>
            {dish.servings && (
              <>
                <span className="text-zinc-600">•</span>
                <span className="text-zinc-400">{dish.servings}</span>
              </>
            )}
          </div>

          <h3 className="font-editorial text-lg font-bold text-[#F5F2EB] leading-snug line-clamp-1 group-hover:text-[#E2BD75] transition-colors">
            {dish.name}
          </h3>

          <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
            {dish.shortDescription || dish.description}
          </p>

          <div className="flex items-center justify-between gap-2 mt-2.5 text-[11px] text-zinc-400">
            <span className="inline-flex items-center gap-1 truncate">
              <Store className="w-3 h-3 text-[#C8A15A] shrink-0" />
              <span className="truncate">{resolvedRestName}</span>
            </span>
            {dish.spiceLevel && (
              <span className="inline-flex items-center gap-1 shrink-0 text-zinc-400">
                <Flame className="w-3 h-3 text-amber-400" />
                {dish.spiceLevel}
              </span>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
          <div>
            <span className="text-lg font-extrabold text-[#E2BD75]">
              ₹{dish.price}
            </span>
            {dish.portionSize && (
              <p className="text-[10px] text-zinc-500 leading-none mt-0.5 truncate max-w-[95px]">
                {dish.portionSize}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {onViewDetails && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewDetails(dish);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[11px] font-semibold text-zinc-200 hover:text-[#E2BD75] inline-flex items-center gap-1 transition-colors"
                title="View Recipe & Details"
              >
                <BookOpen className="w-3 h-3 text-[#C8A15A]" />
                Recipe
              </button>
            )}

            {!isAvailable ? (
              <span className="text-[11px] font-semibold text-zinc-500 px-2">
                Sold Out
              </span>
            ) : qty === 0 ? (
              <>
                <button
                  type="button"
                  onClick={handleAdd}
                  className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-xs font-semibold text-[#F5F2EB] flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-[#C8A15A]" />
                  Add
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="btn-gold px-2.5 py-1.5 rounded-lg text-xs font-bold"
                >
                  <Zap className="w-3 h-3" />
                  Buy
                </button>
              </>
            ) : (
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1.5 px-1.5 py-1 rounded-lg bg-[#C8A15A]/15 border border-[#C8A15A]/40"
              >
                <button
                  type="button"
                  onClick={() =>
                    qty === 1
                      ? removeItem(dishKey)
                      : updateQuantity(dishKey, qty - 1)
                  }
                  className="w-6 h-6 rounded bg-[#C8A15A] text-[#0B0C0E] flex items-center justify-center font-bold"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-xs font-extrabold text-white min-w-[18px] text-center">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => updateQuantity(dishKey, qty + 1)}
                  className="w-6 h-6 rounded bg-[#C8A15A] text-[#0B0C0E] flex items-center justify-center font-bold"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {addedFlash && (
        <div className="absolute inset-0 pointer-events-none bg-[#C8A15A]/10 ring-1 ring-inset ring-[#C8A15A]/50 rounded-2xl" />
      )}
    </div>
  );
}

export default React.memo(DishCard);
