import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Star, Clock, ChevronRight, Utensils, AlertCircle, MapPin } from "lucide-react";
import DishCard from "../components/DishCard";
import DishDetailModal from "../components/DishDetailModal";
import SafeFoodImage from "../components/SafeFoodImage";
import { useCart } from "../context/CartContext";
import { useMenu } from "../context/MenuContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function RestaurantDetail() {
  const { id } = useParams();
  const { totalItems, totalPrice } = useCart();
  const { restaurants: catalogRestaurants, dishes: catalogDishes } = useMenu();

  const [restaurant, setRestaurant] = useState(null);
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inspectedDish, setInspectedDish] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const loadRestaurantData = async () => {
      try {
        const [resRest, resDishes] = await Promise.all([
          fetch(`${API_URL}/api/restaurants/${id}`),
          fetch(`${API_URL}/api/dishes/restaurant/${id}`),
        ]);

        const mongoRest = resRest.ok ? await resRest.json() : null;
        const mongoDishes = resDishes.ok ? await resDishes.json() : [];

        if (isMounted && mongoRest) {
          setRestaurant(mongoRest);
          setDishes(Array.isArray(mongoDishes) ? mongoDishes : []);
          setLoading(false);
          return;
        }
      } catch {
        // Fallback to unified catalog context
      }

      if (isMounted) {
        const foundRest = catalogRestaurants.find(
          (r) => String(r._id || r.id) === String(id)
        );
        if (foundRest) {
          setRestaurant(foundRest);
          const restDishes = catalogDishes.filter(
            (d) =>
              String(d.restaurantId) === String(foundRest._id || foundRest.id)
          );
          setDishes(restDishes);
        } else {
          setRestaurant(null);
        }
        setLoading(false);
      }
    };

    loadRestaurantData();
    return () => {
      isMounted = false;
    };
  }, [id, catalogRestaurants, catalogDishes]);

  if (loading) {
    return (
      <div className="min-h-[65vh] bg-[#0B0C0E] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-[#C8A15A] border-t-transparent rounded-full animate-spin" />
        <p className="text-zinc-400 text-sm font-semibold">Loading kitchen menu...</p>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-[65vh] bg-[#0B0C0E] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mb-4">
          <AlertCircle size={30} />
        </div>
        <h2 className="font-editorial text-2xl font-bold text-[#F5F2EB] mb-2">
          Kitchen not found
        </h2>
        <p className="text-zinc-400 text-sm mb-6 max-w-sm">
          We could not locate this restaurant in our culinary directory.
        </p>
        <Link to="/" className="btn-gold px-6 py-2.5 text-sm">
          Back to Home
        </Link>
      </div>
    );
  }

  const tagsList = Array.isArray(restaurant.tags)
    ? restaurant.tags
    : typeof restaurant.tags === "string"
    ? restaurant.tags.split(",").map((t) => t.trim())
    : ["Multi-cuisine"];

  const groupedMenu = dishes.reduce((acc, item) => {
    const cat = item.category || "Specialties";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const restId = restaurant._id || restaurant.id;
  const defaultImage =
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85";

  return (
    <div className="bg-[#0B0C0E] min-h-screen pb-24">
      {/* HERO HEADER */}
      <div className="relative h-72 md:h-80 w-full bg-zinc-900 border-b border-white/10">
        <SafeFoodImage
          src={restaurant.image || defaultImage}
          alt={restaurant.name}
          category={tagsList[0] || "Biriyani"}
          loading="eager"
          className="w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-[#0B0C0E]/55 to-black/30" />

        <div className="absolute inset-0 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col justify-between py-6">
          <Link
            to="/"
            className="w-10 h-10 bg-black/60 backdrop-blur-md border border-white/15 rounded-full flex items-center justify-center text-white hover:border-[#C8A15A] transition"
          >
            <ArrowLeft size={20} />
          </Link>

          <div className="text-[#F5F2EB]">
            <div className="flex flex-wrap gap-2 mb-3">
              {tagsList.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-[#C8A15A]/15 border border-[#C8A15A]/35 backdrop-blur-md rounded-full text-xs font-semibold text-[#E2BD75]"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="font-editorial text-3xl md:text-4xl font-bold mb-3">
              {restaurant.name}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-medium text-zinc-200">
              <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl">
                <Star className="text-[#C8A15A] fill-current w-4 h-4" />
                <span>
                  {restaurant.rating || 4.6} ({restaurant.reviewCount || "100+"})
                </span>
              </div>
              <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl">
                <Clock className="w-4 h-4 text-[#C8A15A]" />
                <span>{restaurant.time || "25-35 mins"}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl">
                <MapPin className="w-4 h-4 text-[#C8A15A]" />
                <span>{restaurant.location || "City Center"}</span>
              </div>
              <div className="bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl">
                <span>{restaurant.priceForTwo || "₹450 for two"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MENU SECTION */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Utensils className="w-5 h-5 text-[#C8A15A]" />
            <h2 className="font-editorial text-2xl font-bold text-[#F5F2EB]">
              Kitchen Menu
            </h2>
          </div>
          <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            {dishes.length} Dishes Available
          </span>
        </div>

        {dishes.length > 0 ? (
          Object.entries(groupedMenu).map(([category, items]) => (
            <div key={category} className="mb-10">
              <h3 className="font-editorial text-xl font-bold text-[#E2BD75] border-b border-white/[0.08] pb-2 mb-5 flex items-center justify-between">
                <span>{category}</span>
                <span className="text-xs font-sans font-semibold text-zinc-400">
                  ({items.length})
                </span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {items.map((dish) => (
                  <DishCard
                    key={dish._id || dish.id}
                    dish={dish}
                    restaurantId={restId}
                    restaurantName={restaurant.name}
                    onViewDetails={(d) => setInspectedDish(d)}
                  />
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-14 bg-[#13151A] rounded-3xl border border-dashed border-white/15">
            <p className="text-zinc-400 font-medium">
              No dishes added to this kitchen menu yet.
            </p>
          </div>
        )}
      </div>

      {/* STICKY CART BAR */}
      {totalItems > 0 && (
        <div className="fixed bottom-16 md:bottom-4 left-0 right-0 z-40 flex justify-center px-4">
          <div className="w-full max-w-2xl bg-[#13151A]/95 backdrop-blur-xl border border-[#C8A15A]/45 text-[#F5F2EB] rounded-2xl p-4 shadow-2xl flex items-center justify-between">
            <div className="font-bold text-sm">
              {totalItems} {totalItems === 1 ? "item" : "items"} ·{" "}
              <span className="text-[#E2BD75]">₹{totalPrice}</span>
            </div>
            <Link
              to="/cart"
              className="btn-gold px-5 py-2 text-xs font-bold"
            >
              View Cart
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      )}

      {inspectedDish && (
        <DishDetailModal
          dish={inspectedDish}
          onClose={() => setInspectedDish(null)}
        />
      )}
    </div>
  );
}
