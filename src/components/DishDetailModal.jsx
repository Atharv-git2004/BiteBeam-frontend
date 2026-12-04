import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import {
  X, Star, Clock, Flame, Store, Plus, Minus,
  ShoppingBag, Zap, AlertTriangle, Check, Utensils,
} from "lucide-react";
import { useCart } from "../context/CartContext";

function DietaryBadge({ type, isVeg }) {
  const resolved = type || (isVeg ? "Veg" : "Non-Veg");
  const styles =
    resolved === "Veg"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
      : resolved === "Egg"
      ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
      : "border-rose-500/40 bg-rose-500/10 text-rose-300";

  const dotColor =
    resolved === "Veg"
      ? "bg-emerald-400"
      : resolved === "Egg"
      ? "bg-amber-400"
      : "bg-rose-400";

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${styles}`}>
      <span className={`w-2 h-2 rounded-full ${dotColor}`} />
      {resolved}
    </span>
  );
}

export default function DishDetailModal({ dish, onClose }) {
  const navigate = useNavigate();
  const { addItem } = useCart();

  const portions = Array.isArray(dish?.portions) && dish.portions.length > 0
    ? dish.portions
    : [{ label: dish?.portionSize || "Standard", priceDelta: 0 }];

  const defaultPortionIndex = Math.max(
    0,
    portions.findIndex((p) => p.priceDelta === 0)
  );

  const [selectedPortionIdx, setSelectedPortionIdx] = useState(defaultPortionIndex);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!dish) return;
    setSelectedPortionIdx(defaultPortionIndex);
    setSelectedAddOns([]);
    setQty(1);
  }, [dish, defaultPortionIndex]);

  useEffect(() => {
    if (!dish) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dish, onClose]);

  if (!dish) return null;

  const chosenPortion = portions[selectedPortionIdx] || portions[0];
  const basePrice = Number(dish.price || 0);
  const portionDelta = Number(chosenPortion?.priceDelta || 0);
  const addOnsTotal = selectedAddOns.reduce((sum, a) => sum + Number(a.price || 0), 0);
  const unitPrice = Math.max(1, basePrice + portionDelta + addOnsTotal);
  const totalPrice = unitPrice * qty;

  const toggleAddOn = (addOn) => {
    setSelectedAddOns((prev) =>
      prev.some((a) => a.name === addOn.name)
        ? prev.filter((a) => a.name !== addOn.name)
        : [...prev, addOn]
    );
  };

  const handleAdd = (goToCart = false) => {
    if (dish.isAvailable === false) return;
    addItem(dish, dish.restaurantId, dish.restaurantName, {
      selectedPortion: chosenPortion?.label || null,
      selectedAddOns,
      unitPrice,
      quantity: qty,
    });
    onClose?.();
    if (goToCart) navigate("/cart");
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#13151A] border border-white/10 shadow-2xl"
        >
          {/* Image Header */}
          <div className="relative h-60 sm:h-72 w-full bg-[#1C1F26]">
            {dish.image ? (
              <img
                src={dish.image}
                alt={dish.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-600">
                <Utensils className="w-12 h-12" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#13151A] via-black/30 to-transparent" />

            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 backdrop-blur-md border border-white/15 flex items-center justify-center text-white hover:border-[#C8A15A]"
              aria-label="Close dish details"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center gap-2">
              <DietaryBadge type={dish.dietaryType} isVeg={dish.isVeg} />
              {dish.subCategory && (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#C8A15A]/20 border border-[#C8A15A]/40 text-[#E2BD75]">
                  {dish.subCategory}
                </span>
              )}
              {dish.style && (
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-black/60 border border-white/15 text-zinc-200">
                  {dish.style}
                </span>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#C8A15A]">
                    {dish.category}
                  </p>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#F5F2EB] mt-1">
                    {dish.name}
                  </h2>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-extrabold text-[#E2BD75]">
                    ₹{unitPrice}
                  </p>
                  <p className="text-[11px] text-zinc-500">per serving</p>
                </div>
              </div>

              {/* Meta Pills */}
              <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-zinc-300">
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-[#C8A15A] fill-[#C8A15A]" />
                  <strong className="text-white">{dish.rating || 4.7}</strong>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#C8A15A]" />
                  {dish.prepTime || "25 mins"}
                </span>
                {dish.spiceLevel && (
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-400" />
                    Spice: {dish.spiceLevel}
                  </span>
                )}
                {dish.restaurantId ? (
                  <Link
                    to={`/restaurant/${dish.restaurantId}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-[#E2BD75] hover:underline"
                  >
                    <Store className="w-3.5 h-3.5" />
                    {dish.restaurantName || "BiteBeam Kitchen"}
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1 text-zinc-300">
                    <Store className="w-3.5 h-3.5 text-[#C8A15A]" />
                    {dish.restaurantName || "BiteBeam Kitchen"}
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm text-zinc-300 leading-relaxed">
                {dish.description || "Prepared fresh to order using curated spices and prime ingredients."}
              </p>
            </div>

            {/* Ingredients & Allergens */}
            {(dish.ingredients?.length > 0 || dish.allergens?.length > 0) && (
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-3">
                {dish.ingredients?.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                      Key Ingredients
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {dish.ingredients.map((ing) => (
                        <span
                          key={ing}
                          className="text-xs px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-zinc-200"
                        >
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {dish.allergens?.length > 0 && (
                  <div className="flex items-center gap-2 text-xs text-amber-300/90 pt-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>Allergens: {dish.allergens.join(", ")}</span>
                  </div>
                )}
              </div>
            )}

            {/* Portion Variants */}
            {portions.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">
                  Select Portion Size
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {portions.map((p, idx) => {
                    const active = idx === selectedPortionIdx;
                    const priceForPortion = Math.max(1, basePrice + Number(p.priceDelta || 0));
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setSelectedPortionIdx(idx)}
                        className={`px-3.5 py-2.5 rounded-xl border text-left transition ${
                          active
                            ? "bg-[#C8A15A]/15 border-[#C8A15A] text-[#F5F2EB]"
                            : "bg-white/[0.03] border-white/10 text-zinc-400 hover:border-white/25"
                        }`}
                      >
                        <p className="text-xs font-semibold">{p.label}</p>
                        <p className="text-xs font-bold text-[#E2BD75] mt-0.5">
                          ₹{priceForPortion}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Optional Add-ons */}
            {dish.addOns?.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">
                  Optional Add-ons
                </p>
                <div className="space-y-2">
                  {dish.addOns.map((addOn) => {
                    const checked = selectedAddOns.some((a) => a.name === addOn.name);
                    return (
                      <button
                        key={addOn.name}
                        type="button"
                        onClick={() => toggleAddOn(addOn)}
                        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm transition ${
                          checked
                            ? "bg-[#C8A15A]/12 border-[#C8A15A]/60 text-[#F5F2EB]"
                            : "bg-white/[0.03] border-white/[0.08] text-zinc-300 hover:border-white/20"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center border ${
                              checked
                                ? "bg-[#C8A15A] border-[#C8A15A] text-[#0B0C0E]"
                                : "border-zinc-500"
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          {addOn.name}
                        </span>
                        <span className="text-xs font-semibold text-[#E2BD75]">
                          +₹{addOn.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Footer Action Bar */}
            {dish.isAvailable === false ? (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-center text-sm font-semibold text-rose-300">
                Currently Sold Out
              </div>
            ) : (
              <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Quantity */}
                <div className="flex items-center justify-between sm:justify-center gap-3 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/10 flex items-center justify-center text-white"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-bold text-sm text-white w-6 text-center">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/10 flex items-center justify-center text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdd(false)}
                  className="flex-1 btn-outline-gold py-3 px-5 rounded-xl text-sm font-bold"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart · ₹{totalPrice}
                </button>

                <button
                  type="button"
                  onClick={() => handleAdd(true)}
                  className="btn-gold py-3 px-6 rounded-xl text-sm font-bold"
                >
                  <Zap className="w-4 h-4" />
                  Buy Now
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
