import React, { useState, useEffect, useCallback, useMemo, useDeferredValue } from "react";
import { Link } from "react-router-dom";
import {
  ChefHat, Plus, Pencil, Trash2, ToggleLeft, ToggleRight,
  ClipboardList, Store, AlertCircle, CheckCircle, X,
  ArrowLeft, Loader2, Search, FolderPlus, Layers, Clock, ChevronDown,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useMenu, slugifyCategory } from "../context/MenuContext";
import FileUpload from "../components/FileUpload";
import SafeFoodImage from "../components/SafeFoodImage";
import { getCategoryFallbackImage } from "../utils/imageFallback";

const STATUS_FLOW = {
  confirmed: { next: "preparing", label: "Start Preparing" },
  preparing: { next: "on_the_way", label: "Dispatch Order" },
  on_the_way: { next: "delivered", label: "Mark Delivered" },
  delivered: { next: null, label: "Delivered" },
  cancelled: { next: null, label: "Cancelled" },
};

const EMPTY_DISH_FORM = {
  name: "",
  price: "",
  category: "Biriyani",
  subCategory: "",
  style: "",
  spiceLevel: "Medium",
  prepTime: "20 mins",
  cookTime: "25 mins",
  servings: "2 Servings",
  portionSize: "Full Portion",
  dietaryType: "Non-Veg",
  isVeg: false,
  isBestseller: false,
  isAvailable: true,
  description: "",
  ingredientsText: "",
  instructionsText: "",
  allergensText: "",
  image: "",
  portions: [],
  addOns: [],
};

export default function SellerDashboard() {
  const { user, authFetch } = useAuth();
  const {
    categories,
    dishes: storefrontDishes,
    addCategory,
    addDishToStorefront,
    updateDishInStorefront,
    removeDishFromStorefront,
  } = useMenu();

  const [tab, setTab] = useState("menu");
  const [restaurant, setRestaurant] = useState(null);
  const [backendSellerDishes, setBackendSellerDishes] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [warningNote, setWarningNote] = useState("");
  const [success, setSuccess] = useState("");

  // Menu tab filters & pagination
  const [menuCategoryFilter, setMenuCategoryFilter] = useState("All");
  const [menuSearch, setMenuSearch] = useState("");
  const [visibleMenuCount, setVisibleMenuCount] = useState(12);
  const deferredMenuSearch = useDeferredValue(menuSearch);

  // Dish modal state
  const [showDishModal, setShowDishModal] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [dishForm, setDishForm] = useState(EMPTY_DISH_FORM);
  const [categorySearch, setCategorySearch] = useState("");
  const [showNewCategoryInline, setShowNewCategoryInline] = useState(false);
  const [newCategoryDraft, setNewCategoryDraft] = useState({
    name: "",
    subtitle: "",
    image: "",
  });
  const [portionDraft, setPortionDraft] = useState({ label: "", priceDelta: "" });
  const [addOnDraft, setAddOnDraft] = useState({ name: "", price: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Standalone Category Modal
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [standaloneCategory, setStandaloneCategory] = useState({
    name: "",
    subtitle: "",
    description: "",
    image: "",
    initialSubCategory: "",
  });

  // Restaurant profile form
  const [restaurantForm, setRestaurantForm] = useState({
    name: "Chef's Signature Kitchen",
    location: "Kannur Town",
    time: "25-30 mins",
    priceForTwo: "₹450 for two",
    isVeg: false,
    image: "",
    tags: ["Biriyani", "Grilled & Tandoor"],
  });
  const [savingRestaurant, setSavingRestaurant] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setWarningNote("");
    try {
      const [restData, dishData, orderData] = await Promise.allSettled([
        authFetch("/restaurants/my-restaurant"),
        authFetch("/dishes/my-dishes"),
        authFetch("/orders/seller-orders"),
      ]);

      if (restData.status === "fulfilled" && restData.value) {
        setRestaurant(restData.value);
        setRestaurantForm({
          name: restData.value.name || "",
          location: restData.value.location || "",
          time: restData.value.time || "25-30 mins",
          priceForTwo: restData.value.priceForTwo || "₹450 for two",
          isVeg: restData.value.isVeg || false,
          image: restData.value.image || "",
          tags: restData.value.tags || [],
        });
      }

      if (dishData.status === "fulfilled" && Array.isArray(dishData.value)) {
        setBackendSellerDishes(dishData.value);
      }

      if (orderData.status === "fulfilled" && Array.isArray(orderData.value)) {
        setOrders(orderData.value);
      }

      if (
        restData.status === "rejected" &&
        dishData.status === "rejected"
      ) {
        setWarningNote(
          "Live backend sync is offline or using demo mode — all menu & category updates still sync immediately with the storefront locally."
        );
      }
    } catch {
      setWarningNote("Operating in storefront live-sync preview mode.");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const showToast = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(""), 3500);
  };

  // Merge backend seller dishes + storefront dishes so seller can manage everything cleanly
  const sellerDishes = useMemo(() => {
    const map = new Map();
    storefrontDishes.forEach((d) => map.set(String(d._id || d.id), d));
    backendSellerDishes.forEach((bd) => {
      const id = String(bd._id || bd.id);
      const existing = map.get(id) || {};
      map.set(id, { ...existing, ...bd, id, _id: id });
    });
    return Array.from(map.values());
  }, [storefrontDishes, backendSellerDishes]);

  const filteredMenuDishes = useMemo(() => {
    const q = deferredMenuSearch.trim().toLowerCase();
    return sellerDishes.filter((d) => {
      if (
        menuCategoryFilter !== "All" &&
        slugifyCategory(d.category) !== slugifyCategory(menuCategoryFilter)
      ) {
        return false;
      }
      if (q) {
        const text = `${d.name} ${d.category} ${d.subCategory || ""}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [sellerDishes, menuCategoryFilter, deferredMenuSearch]);

  const visibleMenuDishes = useMemo(
    () => filteredMenuDishes.slice(0, visibleMenuCount),
    [filteredMenuDishes, visibleMenuCount]
  );

  // Sub-categories matching the selected category in Add/Edit Dish form
  const activeFormCategoryObj = useMemo(
    () =>
      categories.find(
        (c) =>
          c.name.toLowerCase() === dishForm.category.toLowerCase() ||
          c.slug === slugifyCategory(dishForm.category)
      ),
    [categories, dishForm.category]
  );

  const filteredCategoryOptions = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, categorySearch]);

  const openAddDish = () => {
    setEditingDish(null);
    setFormError("");
    setCategorySearch("");
    setShowNewCategoryInline(false);
    setDishForm({
      ...EMPTY_DISH_FORM,
      category:
        menuCategoryFilter !== "All" ? menuCategoryFilter : "Biriyani",
    });
    setShowDishModal(true);
  };

  const openEditDish = (dish) => {
    setEditingDish(dish);
    setFormError("");
    setCategorySearch("");
    setShowNewCategoryInline(false);
    setDishForm({
      name: dish.name || "",
      price: dish.price || "",
      category: dish.category || "Biriyani",
      subCategory: dish.subCategory || "",
      style: dish.style || "",
      spiceLevel: dish.spiceLevel || "Medium",
      prepTime: dish.prepTime || "20 mins",
      cookTime: dish.cookTime || "25 mins",
      servings: dish.servings || "2 Servings",
      portionSize: dish.portionSize || "Full Portion",
      dietaryType: dish.dietaryType || (dish.isVeg ? "Veg" : "Non-Veg"),
      isVeg: dish.dietaryType === "Veg" || Boolean(dish.isVeg),
      isBestseller: Boolean(dish.isBestseller),
      isAvailable: dish.isAvailable !== false,
      description: dish.description || "",
      ingredientsText: Array.isArray(dish.ingredients)
        ? dish.ingredients.join("\n")
        : "",
      instructionsText: Array.isArray(dish.instructions)
        ? dish.instructions.join("\n")
        : Array.isArray(dish.steps)
        ? dish.steps.join("\n")
        : "",
      allergensText: Array.isArray(dish.allergens)
        ? dish.allergens.join(", ")
        : "",
      image: dish.image || "",
      portions: Array.isArray(dish.portions) ? dish.portions : [],
      addOns: Array.isArray(dish.addOns) ? dish.addOns : [],
    });
    setShowDishModal(true);
  };

  const handleCreateInlineCategory = () => {
    if (!newCategoryDraft.name.trim()) return;
    const created = addCategory(newCategoryDraft);
    if (created) {
      setDishForm((prev) => ({ ...prev, category: created.name, subCategory: "" }));
      setNewCategoryDraft({ name: "", subtitle: "", image: "" });
      setShowNewCategoryInline(false);
      showToast(`Category "${created.name}" created & synced`);
    }
  };

  const handleAddPortion = () => {
    if (!portionDraft.label.trim()) return;
    setDishForm((prev) => ({
      ...prev,
      portions: [
        ...prev.portions,
        {
          label: portionDraft.label.trim(),
          priceDelta: Number(portionDraft.priceDelta || 0),
        },
      ],
    }));
    setPortionDraft({ label: "", priceDelta: "" });
  };

  const handleAddAddOn = () => {
    if (!addOnDraft.name.trim()) return;
    setDishForm((prev) => ({
      ...prev,
      addOns: [
        ...prev.addOns,
        {
          name: addOnDraft.name.trim(),
          price: Number(addOnDraft.price || 0),
        },
      ],
    }));
    setAddOnDraft({ name: "", price: "" });
  };

  const saveDish = async () => {
    if (!dishForm.name.trim()) {
      setFormError("Dish name is required.");
      return;
    }
    if (!dishForm.price || Number(dishForm.price) <= 0) {
      setFormError("Please enter a valid price greater than 0.");
      return;
    }
    if (!dishForm.category.trim()) {
      setFormError("Please select or create a category.");
      return;
    }

    setFormError("");
    setSaving(true);

    // Ensure the category exists in MenuContext
    addCategory({ name: dishForm.category.trim() });

    const payload = {
      name: dishForm.name.trim(),
      price: Number(dishForm.price),
      category: dishForm.category.trim(),
      categorySlug: slugifyCategory(dishForm.category.trim()),
      subCategory: dishForm.subCategory.trim(),
      style: dishForm.style.trim(),
      spiceLevel: dishForm.spiceLevel,
      prepTime: dishForm.prepTime.trim() || "20 mins",
      cookTime: dishForm.cookTime.trim() || "25 mins",
      servings: dishForm.servings.trim() || "2 Servings",
      portionSize: dishForm.portionSize.trim() || "Standard",
      dietaryType: dishForm.dietaryType,
      isVeg: dishForm.dietaryType === "Veg",
      isBestseller: dishForm.isBestseller,
      isAvailable: dishForm.isAvailable,
      shortDescription: dishForm.description.trim(),
      description: dishForm.description.trim(),
      ingredients: dishForm.ingredientsText
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean),
      instructions: dishForm.instructionsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      allergens: dishForm.allergensText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      portions: dishForm.portions,
      addOns: dishForm.addOns,
      image:
        dishForm.image.trim() ||
        getCategoryFallbackImage(dishForm.category.trim()),
      restaurantId: restaurant?._id || 101,
      restaurantName: restaurant?.name || restaurantForm.name || "Chef's Signature Kitchen",
    };

    try {
      if (editingDish) {
        const targetId = editingDish._id || editingDish.id;
        // Immediate storefront sync
        updateDishInStorefront(targetId, payload);

        // Attempt live backend update if this dish is a MongoDB record
        if (restaurant?._id && !String(targetId).startsWith("dish-") && !String(targetId).startsWith("seller-dish-")) {
          try {
            const updated = await authFetch(`/dishes/${targetId}`, {
              method: "PUT",
              body: JSON.stringify(payload),
            });
            setBackendSellerDishes((prev) =>
              prev.map((d) => (d._id === updated._id ? { ...payload, ...updated } : d))
            );
          } catch {
            // Storefront local sync already applied
          }
        }
        showToast(`"${payload.name}" updated & live on storefront`);
      } else {
        let createdRecord = null;
        if (restaurant?._id) {
          try {
            createdRecord = await authFetch("/dishes", {
              method: "POST",
              body: JSON.stringify(payload),
            });
            setBackendSellerDishes((prev) => [{ ...payload, ...createdRecord }, ...prev]);
          } catch {
            // Backend optional; fallback to immediate storefront sync
          }
        }
        addDishToStorefront(createdRecord ? { ...payload, ...createdRecord } : payload);
        showToast(`"${payload.name}" published live under ${payload.category}`);
      }

      setShowDishModal(false);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (dish) => {
    const id = dish._id || dish.id;
    const nextAvail = dish.isAvailable === false;
    updateDishInStorefront(id, { isAvailable: nextAvail });
    if (!String(id).startsWith("dish-") && !String(id).startsWith("seller-dish-")) {
      try {
        await authFetch(`/dishes/${id}`, {
          method: "PUT",
          body: JSON.stringify({ isAvailable: nextAvail }),
        });
      } catch {}
    }
    showToast(`${dish.name} marked ${nextAvail ? "In Stock" : "Sold Out"}`);
  };

  const handleDeleteDish = async (dish) => {
    if (!confirm(`Remove "${dish.name}" from menu?`)) return;
    const id = dish._id || dish.id;
    removeDishFromStorefront(id);
    setBackendSellerDishes((prev) => prev.filter((d) => (d._id || d.id) !== id));
    if (!String(id).startsWith("dish-") && !String(id).startsWith("seller-dish-")) {
      try {
        await authFetch(`/dishes/${id}`, { method: "DELETE" });
      } catch {}
    }
    showToast(`"${dish.name}" removed from storefront`);
  };

  const handleSaveStandaloneCategory = (e) => {
    e.preventDefault();
    if (!standaloneCategory.name.trim()) return;
    const created = addCategory(standaloneCategory);
    if (created) {
      setShowCategoryModal(false);
      setStandaloneCategory({
        name: "",
        subtitle: "",
        description: "",
        image: "",
        initialSubCategory: "",
      });
      showToast(`Category "${created.name}" added to Featured Categories`);
    }
  };

  const advanceOrderStatus = async (order) => {
    const next = STATUS_FLOW[order.status]?.next;
    if (!next) return;
    try {
      const updated = await authFetch(`/orders/${order._id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: next }),
      });
      setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
      showToast(`Order updated to ${next.replace(/_/g, " ")}`);
    } catch (err) {
      alert(err.message);
    }
  };

  const saveRestaurant = async () => {
    if (!restaurantForm.name?.trim() || !restaurantForm.location?.trim()) {
      alert("Please enter both Kitchen Name and Location.");
      return;
    }
    setSavingRestaurant(true);
    try {
      let updated;
      if (restaurant?._id) {
        updated = await authFetch(`/restaurants/${restaurant._id}`, {
          method: "PUT",
          body: JSON.stringify(restaurantForm),
        });
      } else {
        updated = await authFetch("/restaurants", {
          method: "POST",
          body: JSON.stringify(restaurantForm),
        });
      }
      setRestaurant(updated);
      showToast("Kitchen profile saved");
    } catch (err) {
      alert(err.message || "Could not save kitchen profile to backend");
    } finally {
      setSavingRestaurant(false);
    }
  };

  const TABS = [
    { id: "menu", label: "Menu & Categories", icon: ChefHat, count: sellerDishes.length },
    {
      id: "orders",
      label: "Incoming Orders",
      icon: ClipboardList,
      count: orders.filter((o) => o.status !== "delivered").length,
    },
    { id: "restaurant", label: "Kitchen Profile", icon: Store, count: null },
  ];

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F5F2EB] pb-20">
      {/* Sticky Header */}
      <div className="bg-[#121418]/95 backdrop-blur-xl border-b border-white/10 sticky top-16 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-[#E2BD75]"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8A15A]">
                Seller Portal
              </p>
              <h1 className="font-editorial text-xl sm:text-2xl font-bold text-[#F5F2EB]">
                {restaurant?.name || restaurantForm.name || "Culinary Partner Hub"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {success && (
              <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-1.5 rounded-full flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5" />
                {success}
              </span>
            )}
            <Link
              to="/menu"
              className="hidden sm:inline-flex btn-outline-gold px-4 py-1.5 text-xs"
            >
              Preview Live Storefront
            </Link>
            <div className="w-9 h-9 rounded-full bg-[#C8A15A] text-[#0B0C0E] flex items-center justify-center text-sm font-extrabold">
              {user?.name?.[0]?.toUpperCase() || "S"}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex gap-2 overflow-x-auto scrollbar-hidden">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                tab === t.id
                  ? "border-[#C8A15A] text-[#E2BD75]"
                  : "border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
              {t.count != null && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/[0.06] text-[#E2BD75]">
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
        {warningNote && (
          <div className="rounded-2xl p-4 bg-[#C8A15A]/10 border border-[#C8A15A]/30 flex items-center gap-3 text-xs text-[#E2BD75]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{warningNote}</span>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Dishes", value: sellerDishes.length },
            { label: "Live Categories", value: categories.length },
            {
              label: "In Stock",
              value: sellerDishes.filter((d) => d.isAvailable !== false).length,
            },
            {
              label: "Pending Orders",
              value: orders.filter((o) => o.status !== "delivered").length,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-[#13151A] border border-white/[0.08] p-4"
            >
              <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                {stat.label}
              </p>
              <p className="font-editorial text-2xl font-bold text-[#E2BD75] mt-1">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#C8A15A] animate-spin" />
          </div>
        ) : (
          <>
            {/* ================= MENU & CATEGORIES TAB ================= */}
            {tab === "menu" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-editorial text-2xl font-bold text-[#F5F2EB]">
                      Menu &amp; Category Manager
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Add dishes under standard or custom categories — updates appear instantly on the storefront
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowCategoryModal(true)}
                      className="btn-outline-gold px-4 py-2.5 text-xs font-semibold"
                    >
                      <FolderPlus className="w-4 h-4" />
                      Add Category
                    </button>
                    <button
                      type="button"
                      onClick={openAddDish}
                      className="btn-gold px-5 py-2.5 text-xs font-bold"
                    >
                      <Plus className="w-4 h-4" />
                      Add New Food Item
                    </button>
                  </div>
                </div>

                {/* Filter & Search Bar */}
                <div className="p-4 rounded-2xl bg-[#13151A] border border-white/[0.08] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={menuSearch}
                        onChange={(e) => setMenuSearch(e.target.value)}
                        placeholder="Search dishes, categories, variants..."
                        className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs sm:text-sm text-[#F5F2EB] placeholder-zinc-500 focus:outline-none focus:border-[#C8A15A]"
                      />
                    </div>
                    <span className="text-xs text-zinc-400">
                      Showing <strong className="text-white">{filteredMenuDishes.length}</strong> items
                    </span>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto scrollbar-hidden pb-1">
                    <button
                      type="button"
                      onClick={() => setMenuCategoryFilter("All")}
                      className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                        menuCategoryFilter === "All"
                          ? "bg-[#C8A15A] text-[#0B0C0E]"
                          : "bg-white/[0.04] border border-white/10 text-zinc-300"
                      }`}
                    >
                      All ({sellerDishes.length})
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => setMenuCategoryFilter(cat.name)}
                        className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                          menuCategoryFilter.toLowerCase() === cat.name.toLowerCase()
                            ? "bg-[#C8A15A] text-[#0B0C0E]"
                            : "bg-white/[0.04] border border-white/10 text-zinc-300"
                        }`}
                      >
                        {cat.name} ({cat.dishCount})
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dish Cards Grid */}
                {filteredMenuDishes.length === 0 ? (
                  <div className="rounded-2xl bg-[#13151A] border border-dashed border-white/15 p-12 text-center">
                    <ChefHat className="w-10 h-10 text-[#C8A15A] mx-auto mb-3 opacity-80" />
                    <p className="font-editorial text-lg font-bold text-white">
                      No dishes in this filter yet
                    </p>
                    <button
                      type="button"
                      onClick={openAddDish}
                      className="btn-gold mt-4 px-5 py-2 text-xs"
                    >
                      Add First Dish
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {visibleMenuDishes.map((dish) => {
                      const dType = dish.dietaryType || (dish.isVeg ? "Veg" : "Non-Veg");
                      const avail = dish.isAvailable !== false;
                      return (
                        <div
                          key={dish._id || dish.id}
                          className="rounded-2xl bg-[#14161B] border border-white/[0.08] overflow-hidden flex flex-col justify-between"
                        >
                          <div>
                            <div className="relative h-36 bg-zinc-900">
                              <SafeFoodImage
                                src={dish.image}
                                alt={dish.name}
                                category={dish.category}
                                className={`w-full h-full object-cover ${
                                  !avail ? "grayscale opacity-45" : ""
                                }`}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#14161B] via-transparent to-transparent" />
                              <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/70 border border-white/15 text-[10px] font-semibold text-zinc-200">
                                {dType}
                              </span>
                              <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/70 border border-[#C8A15A]/40 text-[10px] font-bold text-[#E2BD75]">
                                {dish.category}
                              </span>
                            </div>

                            <div className="p-4 space-y-1.5">
                              {dish.subCategory && (
                                <p className="text-[11px] font-semibold text-[#C8A15A]">
                                  {dish.subCategory}
                                </p>
                              )}
                              <h3 className="font-editorial text-base font-bold text-[#F5F2EB] line-clamp-1">
                                {dish.name}
                              </h3>
                              <div className="flex items-center justify-between text-xs text-zinc-400">
                                <span className="font-extrabold text-[#E2BD75] text-sm">
                                  ₹{dish.price}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-[#C8A15A]" />
                                  {dish.prepTime || "25 mins"}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="px-4 py-3 border-t border-white/[0.06] flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => handleToggleAvailability(dish)}
                              className={`flex items-center gap-1.5 text-xs font-semibold ${
                                avail ? "text-emerald-400" : "text-zinc-500"
                              }`}
                            >
                              {avail ? (
                                <ToggleRight className="w-5 h-5 text-emerald-400" />
                              ) : (
                                <ToggleLeft className="w-5 h-5" />
                              )}
                              {avail ? "In Stock" : "Sold Out"}
                            </button>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditDish(dish)}
                                className="p-2 rounded-lg bg-white/[0.04] hover:bg-[#C8A15A]/20 text-zinc-300 hover:text-[#E2BD75] transition"
                                title="Edit Dish"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDish(dish)}
                                className="p-2 rounded-lg bg-white/[0.04] hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 transition"
                                title="Delete Dish"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    </div>
                    {filteredMenuDishes.length > visibleMenuDishes.length && (
                      <div className="pt-2 flex justify-center">
                        <button
                          type="button"
                          onClick={() => setVisibleMenuCount((c) => c + 12)}
                          className="btn-outline-gold px-6 py-2.5 text-xs font-semibold"
                        >
                          Show More Dishes ({filteredMenuDishes.length - visibleMenuDishes.length} remaining)
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* ================= INCOMING ORDERS TAB ================= */}
            {tab === "orders" && (
              <div className="space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#F5F2EB]">
                  Incoming Kitchen Orders ({orders.length})
                </h2>
                {orders.length === 0 ? (
                  <div className="rounded-2xl bg-[#13151A] border border-white/[0.08] p-12 text-center text-zinc-400">
                    <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-50 text-[#C8A15A]" />
                    <p className="text-sm font-medium">No kitchen orders received yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {orders.map((order) => {
                      const sf = STATUS_FLOW[order.status];
                      return (
                        <div
                          key={order._id}
                          className="rounded-2xl bg-[#14161B] border border-white/[0.08] p-5 space-y-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-bold text-white">
                                Order #{order._id?.slice(-6).toUpperCase()}
                              </p>
                              <p className="text-xs text-zinc-400 mt-0.5">
                                {order.user?.name || "Customer"} •{" "}
                                {new Date(order.createdAt).toLocaleString()}
                              </p>
                            </div>
                            <span className="px-3 py-1 rounded-full bg-[#C8A15A]/15 border border-[#C8A15A]/30 text-[#E2BD75] text-[11px] font-bold uppercase">
                              {order.status?.replace(/_/g, " ")}
                            </span>
                          </div>

                          <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-xs space-y-1.5">
                            {order.items?.map((item, i) => (
                              <div key={i} className="flex justify-between text-zinc-300">
                                <span>
                                  {item.name} × {item.quantity}
                                </span>
                                <span className="font-semibold text-white">
                                  ₹{item.price * item.quantity}
                                </span>
                              </div>
                            ))}
                            <div className="border-t border-white/10 pt-2 mt-2 flex justify-between font-bold text-[#E2BD75]">
                              <span>Total</span>
                              <span>₹{order.totalAmount}</span>
                            </div>
                          </div>

                          {sf?.next && (
                            <button
                              type="button"
                              onClick={() => advanceOrderStatus(order)}
                              className="btn-gold px-4 py-2 text-xs font-bold"
                            >
                              {sf.label}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ================= KITCHEN PROFILE TAB ================= */}
            {tab === "restaurant" && (
              <div className="max-w-2xl space-y-5">
                <h2 className="font-editorial text-2xl font-bold text-[#F5F2EB]">
                  {restaurant ? "Edit Kitchen Profile" : "Set Up Your Kitchen"}
                </h2>
                <div className="rounded-2xl bg-[#13151A] border border-white/[0.08] p-6 space-y-4">
                  {[
                    { label: "Kitchen / Restaurant Name", name: "name", placeholder: "e.g. Ammachi's Royal Kitchen" },
                    { label: "Location / Area", name: "location", placeholder: "e.g. Kannur Town" },
                    { label: "Estimated Delivery Time", name: "time", placeholder: "e.g. 25-30 mins" },
                    { label: "Average Cost for Two", name: "priceForTwo", placeholder: "e.g. ₹450 for two" },
                  ].map((field) => (
                    <div key={field.name}>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={restaurantForm[field.name]}
                        onChange={(e) =>
                          setRestaurantForm((p) => ({ ...p, [field.name]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                      />
                    </div>
                  ))}

                  <FileUpload
                    label="Kitchen Cover Image"
                    value={restaurantForm.image}
                    onChange={(url) =>
                      setRestaurantForm((p) => ({ ...p, image: url }))
                    }
                    aspectRatio="video"
                  />

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Specialty Tags (comma separated)
                    </label>
                    <input
                      type="text"
                      value={(restaurantForm.tags || []).join(", ")}
                      onChange={(e) =>
                        setRestaurantForm((p) => ({
                          ...p,
                          tags: e.target.value
                            .split(",")
                            .map((t) => t.trim())
                            .filter(Boolean),
                        }))
                      }
                      placeholder="Biriyani, Grilled & Tandoor, Seafood"
                      className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                    />
                  </div>

                  <label className="flex items-center gap-2.5 cursor-pointer text-sm text-zinc-300">
                    <input
                      type="checkbox"
                      checked={restaurantForm.isVeg}
                      onChange={(e) =>
                        setRestaurantForm((p) => ({ ...p, isVeg: e.target.checked }))
                      }
                      className="w-4 h-4 accent-[#C8A15A]"
                    />
                    Pure Vegetarian Kitchen
                  </label>

                  <button
                    type="button"
                    onClick={saveRestaurant}
                    disabled={savingRestaurant}
                    className="w-full btn-gold py-3 text-sm font-bold disabled:opacity-50"
                  >
                    {savingRestaurant ? "Saving..." : "Save Kitchen Profile"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ================= ADD / EDIT FOOD MODAL ================= */}
      {showDishModal && (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#13151A] border border-white/10 shadow-2xl">
            <div className="sticky top-0 z-10 bg-[#13151A]/95 backdrop-blur-md px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-[#C8A15A] font-bold">
                  Storefront Live Sync
                </p>
                <h3 className="font-editorial text-xl font-bold text-[#F5F2EB]">
                  {editingDish ? "Edit Food Item" : "Add New Food Item"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDishModal(false)}
                className="w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center text-zinc-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {formError}
                </div>
              )}

              {/* Dish Name & Price */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Dish Name *
                  </label>
                  <input
                    type="text"
                    value={dishForm.name}
                    onChange={(e) => setDishForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Royal Thalassery Chicken Biriyani"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={dishForm.price}
                    onChange={(e) => setDishForm((p) => ({ ...p, price: e.target.value }))}
                    placeholder="e.g. 260"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                  />
                </div>
              </div>

              {/* Category Selection + Search + Custom Category Creation */}
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.08] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#E2BD75] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    Category *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowNewCategoryInline((v) => !v)}
                    className="text-xs font-semibold text-[#C8A15A] hover:underline flex items-center gap-1"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    {showNewCategoryInline ? "Cancel New Category" : "+ Add New Category"}
                  </button>
                </div>

                {showNewCategoryInline && (
                  <div className="p-3.5 rounded-xl bg-[#C8A15A]/10 border border-[#C8A15A]/30 space-y-2.5">
                    <p className="text-xs font-semibold text-[#E2BD75]">
                      Create New Storefront Category
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={newCategoryDraft.name}
                        onChange={(e) =>
                          setNewCategoryDraft((p) => ({ ...p, name: e.target.value }))
                        }
                        placeholder="Category Name (e.g. Arabic Mandi)"
                        className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-[#C8A15A]"
                      />
                      <input
                        type="text"
                        value={newCategoryDraft.subtitle}
                        onChange={(e) =>
                          setNewCategoryDraft((p) => ({ ...p, subtitle: e.target.value }))
                        }
                        placeholder="Short subtitle (optional)"
                        className="px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-[#C8A15A]"
                      />
                    </div>
                    <input
                      type="text"
                      value={newCategoryDraft.image}
                      onChange={(e) =>
                        setNewCategoryDraft((p) => ({ ...p, image: e.target.value }))
                      }
                      placeholder="Cover Image URL (optional)"
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-[#C8A15A]"
                    />
                    <button
                      type="button"
                      onClick={handleCreateInlineCategory}
                      className="btn-gold px-4 py-1.5 text-xs font-bold"
                    >
                      Save &amp; Select Category
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      placeholder="Filter categories..."
                      className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-zinc-200 focus:outline-none focus:border-[#C8A15A]"
                    />
                  </div>
                  <select
                    value={dishForm.category}
                    onChange={(e) =>
                      setDishForm((p) => ({
                        ...p,
                        category: e.target.value,
                        subCategory: "",
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#1C1F26] border border-white/15 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                  >
                    {filteredCategoryOptions.map((c) => (
                      <option key={c.slug} value={c.name} className="bg-[#13151A]">
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sub-Category / Variant Picker + Custom Input */}
                <div className="pt-1 space-y-2">
                  <label className="block text-xs font-semibold text-zinc-300">
                    Sub-Category / Variant (e.g., Chicken Biriyani, Mutton Biriyani, Beef Biriyani)
                  </label>
                  {activeFormCategoryObj?.subCategories?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {activeFormCategoryObj.subCategories.map((sub) => {
                        const chosen =
                          dishForm.subCategory.toLowerCase() === sub.toLowerCase();
                        return (
                          <button
                            key={sub}
                            type="button"
                            onClick={() =>
                              setDishForm((p) => ({
                                ...p,
                                subCategory: chosen ? "" : sub,
                              }))
                            }
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                              chosen
                                ? "bg-[#C8A15A] border-[#C8A15A] text-[#0B0C0E]"
                                : "bg-white/[0.04] border-white/10 text-zinc-300 hover:border-[#C8A15A]/40"
                            }`}
                          >
                            {sub}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <input
                    type="text"
                    value={dishForm.subCategory}
                    onChange={(e) =>
                      setDishForm((p) => ({ ...p, subCategory: e.target.value }))
                    }
                    placeholder="Select above or type custom sub-category / variant..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs sm:text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                  />
                </div>
              </div>

              {/* Dietary Type & Availability */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Dietary Tag
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 bg-white/[0.03] border border-white/10 p-1 rounded-xl">
                    {["Veg", "Non-Veg", "Egg"].map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setDishForm((p) => ({
                            ...p,
                            dietaryType: tag,
                            isVeg: tag === "Veg",
                          }))
                        }
                        className={`py-2 rounded-lg text-xs font-bold transition ${
                          dishForm.dietaryType === tag
                            ? "bg-[#C8A15A] text-[#0B0C0E]"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Stock &amp; Highlight
                  </label>
                  <div className="flex items-center gap-3 h-[42px]">
                    <button
                      type="button"
                      onClick={() =>
                        setDishForm((p) => ({ ...p, isAvailable: !p.isAvailable }))
                      }
                      className={`flex-1 h-full rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                        dishForm.isAvailable
                          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                          : "bg-rose-500/15 border-rose-500/40 text-rose-300"
                      }`}
                    >
                      {dishForm.isAvailable ? "In Stock" : "Sold Out"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setDishForm((p) => ({ ...p, isBestseller: !p.isBestseller }))
                      }
                      className={`flex-1 h-full rounded-xl border text-xs font-bold transition ${
                        dishForm.isBestseller
                          ? "bg-[#C8A15A]/20 border-[#C8A15A] text-[#E2BD75]"
                          : "bg-white/[0.04] border-white/10 text-zinc-400"
                      }`}
                    >
                      {dishForm.isBestseller ? "★ Signature" : "Standard"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Prep Time, Cook Time, Servings, Spice Level */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                    Prep Time
                  </label>
                  <input
                    type="text"
                    value={dishForm.prepTime}
                    onChange={(e) => setDishForm((p) => ({ ...p, prepTime: e.target.value }))}
                    placeholder="20 mins"
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                    Cook Time
                  </label>
                  <input
                    type="text"
                    value={dishForm.cookTime}
                    onChange={(e) => setDishForm((p) => ({ ...p, cookTime: e.target.value }))}
                    placeholder="25 mins"
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                    Servings
                  </label>
                  <input
                    type="text"
                    value={dishForm.servings}
                    onChange={(e) => setDishForm((p) => ({ ...p, servings: e.target.value }))}
                    placeholder="2 Servings"
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                    Spice Level
                  </label>
                  <select
                    value={dishForm.spiceLevel}
                    onChange={(e) => setDishForm((p) => ({ ...p, spiceLevel: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#1C1F26] border border-white/10 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                  >
                    {["Mild", "Medium", "Spicy", "Extra Hot"].map((lvl) => (
                      <option key={lvl} value={lvl} className="bg-[#13151A]">
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                    Culinary Style
                  </label>
                  <input
                    type="text"
                    value={dishForm.style}
                    onChange={(e) => setDishForm((p) => ({ ...p, style: e.target.value }))}
                    placeholder="Malabar Dum / Wood-Fired"
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                    Portion Label
                  </label>
                  <input
                    type="text"
                    value={dishForm.portionSize}
                    onChange={(e) => setDishForm((p) => ({ ...p, portionSize: e.target.value }))}
                    placeholder="Full Handi (580g)"
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={dishForm.description}
                  onChange={(e) => setDishForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Describe preparation, spices, aroma, and accompaniments..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A] resize-none"
                />
              </div>

              {/* Image Upload + URL input */}
              <div className="space-y-3">
                <FileUpload
                  label="Dish Photo Upload"
                  value={dishForm.image}
                  onChange={(url) => setDishForm((p) => ({ ...p, image: url }))}
                  aspectRatio="video"
                />
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                    Or Paste Food Image URL
                  </label>
                  <input
                    type="url"
                    value={dishForm.image}
                    onChange={(e) => setDishForm((p) => ({ ...p, image: e.target.value }))}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                  />
                </div>
              </div>

              {/* Ingredients & Step-by-Step Instructions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                    Ingredients with Quantities (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={dishForm.ingredientsText}
                    onChange={(e) =>
                      setDishForm((p) => ({ ...p, ingredientsText: e.target.value }))
                    }
                    placeholder={"500g Aged Basmati Rice\n750g Chicken Cuts\n2 tbsp Ghee"}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A] resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                    Preparation Instructions (one step per line)
                  </label>
                  <textarea
                    rows={3}
                    value={dishForm.instructionsText}
                    onChange={(e) =>
                      setDishForm((p) => ({ ...p, instructionsText: e.target.value }))
                    }
                    placeholder={"Marinate chicken with spices.\nLayer parboiled rice over masala.\nSeal and steam on low dum."}
                    className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A] resize-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                  Allergens (comma separated)
                </label>
                <input
                  type="text"
                  value={dishForm.allergensText}
                  onChange={(e) =>
                    setDishForm((p) => ({ ...p, allergensText: e.target.value }))
                  }
                  placeholder="Dairy, Tree Nuts"
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
                />
              </div>

              {/* Optional Portion Variants & Add-ons Builder */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.08] space-y-2.5">
                  <p className="text-xs font-semibold text-[#E2BD75]">
                    Portion Variants (Half / Full)
                  </p>
                  {dishForm.portions.map((pt, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-xs bg-white/[0.04] px-2.5 py-1.5 rounded-lg"
                    >
                      <span>
                        {pt.label} ({pt.priceDelta >= 0 ? `+₹${pt.priceDelta}` : `-₹${Math.abs(pt.priceDelta)}`})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDishForm((p) => ({
                            ...p,
                            portions: p.portions.filter((_, idx) => idx !== i),
                          }))
                        }
                        className="text-rose-400"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={portionDraft.label}
                      onChange={(e) =>
                        setPortionDraft((p) => ({ ...p, label: e.target.value }))
                      }
                      placeholder="Half / Full"
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white"
                    />
                    <input
                      type="number"
                      value={portionDraft.priceDelta}
                      onChange={(e) =>
                        setPortionDraft((p) => ({ ...p, priceDelta: e.target.value }))
                      }
                      placeholder="+/- ₹"
                      className="w-16 px-2 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddPortion}
                      className="px-2.5 py-1.5 rounded-lg bg-[#C8A15A]/20 text-[#E2BD75] text-xs font-bold"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.08] space-y-2.5">
                  <p className="text-xs font-semibold text-[#E2BD75]">
                    Optional Add-ons
                  </p>
                  {dishForm.addOns.map((ao, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-xs bg-white/[0.04] px-2.5 py-1.5 rounded-lg"
                    >
                      <span>
                        {ao.name} (+₹{ao.price})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDishForm((p) => ({
                            ...p,
                            addOns: p.addOns.filter((_, idx) => idx !== i),
                          }))
                        }
                        className="text-rose-400"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={addOnDraft.name}
                      onChange={(e) =>
                        setAddOnDraft((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="Mint Raita"
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white"
                    />
                    <input
                      type="number"
                      value={addOnDraft.price}
                      onChange={(e) =>
                        setAddOnDraft((p) => ({ ...p, price: e.target.value }))
                      }
                      placeholder="₹"
                      className="w-16 px-2 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddAddOn}
                      className="px-2.5 py-1.5 rounded-lg bg-[#C8A15A]/20 text-[#E2BD75] text-xs font-bold"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit Actions */}
              <div className="flex gap-3 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowDishModal(false)}
                  className="flex-1 btn-ghost py-3 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveDish}
                  disabled={saving}
                  className="flex-1 btn-gold py-3 text-sm font-bold disabled:opacity-60"
                >
                  {saving
                    ? "Publishing..."
                    : editingDish
                    ? "Update & Sync Dish"
                    : "Publish Dish Live"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= STANDALONE ADD CATEGORY MODAL ================= */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveStandaloneCategory}
            className="w-full max-w-md rounded-3xl bg-[#13151A] border border-white/10 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-xl font-bold text-[#F5F2EB]">
                Create Food Category
              </h3>
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                Category Name *
              </label>
              <input
                type="text"
                required
                value={standaloneCategory.name}
                onChange={(e) =>
                  setStandaloneCategory((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Arabic Mandi & Kabsa"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                Initial Sub-Category / Variant
              </label>
              <input
                type="text"
                value={standaloneCategory.initialSubCategory}
                onChange={(e) =>
                  setStandaloneCategory((p) => ({
                    ...p,
                    initialSubCategory: e.target.value,
                  }))
                }
                placeholder="e.g. Kuzhi Mandi"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400 mb-1">
                Short Subtitle
              </label>
              <input
                type="text"
                value={standaloneCategory.subtitle}
                onChange={(e) =>
                  setStandaloneCategory((p) => ({ ...p, subtitle: e.target.value }))
                }
                placeholder="e.g. Slow-Smoked Yemeni Rice Classics"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#C8A15A]"
              />
            </div>

            <FileUpload
              label="Category Card Photo"
              value={standaloneCategory.image}
              onChange={(url) =>
                setStandaloneCategory((p) => ({ ...p, image: url }))
              }
              aspectRatio="video"
            />

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
                className="flex-1 btn-ghost py-2.5 text-sm font-semibold"
              >
                Cancel
              </button>
              <button type="submit" className="flex-1 btn-gold py-2.5 text-sm font-bold">
                Create Category
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
