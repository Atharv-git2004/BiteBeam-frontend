import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import {
  DEFAULT_CATEGORIES,
  INITIAL_DISHES,
  restaurants as MOCK_RESTAURANTS,
} from "../data/mockData";

const MenuContext = createContext(null);

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`;
const STORAGE_CUSTOM_CATEGORIES = "bitebeam_custom_categories_v1";
const STORAGE_CUSTOM_DISHES = "bitebeam_custom_dishes_v1";
const STORAGE_UPDATED_DISHES = "bitebeam_updated_dishes_v1";
const STORAGE_DELETED_DISH_IDS = "bitebeam_deleted_dish_ids_v1";

export function slugifyCategory(name = "") {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizeDish(raw) {
  const categoryName = raw.category?.trim() || "Specialties";
  const dietaryType =
    raw.dietaryType || (raw.isVeg === false ? "Non-Veg" : "Veg");
  return {
    ...raw,
    id: raw._id || raw.id,
    _id: raw._id || raw.id,
    category: categoryName,
    categorySlug: raw.categorySlug || slugifyCategory(categoryName),
    subCategory: raw.subCategory?.trim() || "",
    style: raw.style?.trim() || "",
    spiceLevel: raw.spiceLevel || "Medium",
    prepTime: raw.prepTime || "25 mins",
    portionSize: raw.portionSize || "Standard",
    dietaryType,
    isVeg: dietaryType === "Veg",
    isAvailable: raw.isAvailable !== undefined ? raw.isAvailable : true,
    rating: raw.rating || 4.6,
    price: Number(raw.price || 0),
    ingredients: Array.isArray(raw.ingredients)
      ? raw.ingredients
      : typeof raw.ingredients === "string" && raw.ingredients.trim()
      ? raw.ingredients.split(",").map((s) => s.trim()).filter(Boolean)
      : [],
    allergens: Array.isArray(raw.allergens)
      ? raw.allergens
      : typeof raw.allergens === "string" && raw.allergens.trim()
      ? raw.allergens.split(",").map((s) => s.trim()).filter(Boolean)
      : [],
    portions: Array.isArray(raw.portions) ? raw.portions : [],
    addOns: Array.isArray(raw.addOns) ? raw.addOns : [],
    restaurantId: raw.restaurant?._id || raw.restaurantId || raw.restaurant,
    restaurantName:
      raw.restaurant?.name || raw.restaurantName || "BiteBeam Kitchen",
  };
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function MenuProvider({ children }) {
  const [backendDishes, setBackendDishes] = useState([]);
  const [restaurants, setRestaurants] = useState(MOCK_RESTAURANTS);
  const [loading, setLoading] = useState(true);

  const [customCategories, setCustomCategories] = useState(() =>
    readStorage(STORAGE_CUSTOM_CATEGORIES, [])
  );
  const [customDishes, setCustomDishes] = useState(() =>
    readStorage(STORAGE_CUSTOM_DISHES, [])
  );
  const [updatedDishesMap, setUpdatedDishesMap] = useState(() =>
    readStorage(STORAGE_UPDATED_DISHES, {})
  );
  const [deletedDishIds, setDeletedDishIds] = useState(() =>
    readStorage(STORAGE_DELETED_DISH_IDS, [])
  );

  // Sync catalog with live backend if available
  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const [dishRes, restRes] = await Promise.allSettled([
        fetch(`${API_URL}/dishes`),
        fetch(`${API_URL}/restaurants`),
      ]);

      if (dishRes.status === "fulfilled" && dishRes.value.ok) {
        const dData = await dishRes.value.json();
        if (Array.isArray(dData)) {
          setBackendDishes(dData.map(normalizeDish));
        }
      }

      if (restRes.status === "fulfilled" && restRes.value.ok) {
        const rData = await restRes.value.json();
        if (Array.isArray(rData) && rData.length > 0) {
          const seen = new Set(rData.map((r) => String(r._id || r.id)));
          const combinedRests = [
            ...rData,
            ...MOCK_RESTAURANTS.filter((mr) => !seen.has(String(mr.id))),
          ];
          setRestaurants(combinedRests);
        }
      }
    } catch (err) {
      console.warn("Catalog sync fallback to local catalog:", err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  // Persist local seller updates so storefront reflects changes immediately across reloads
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_CATEGORIES, JSON.stringify(customCategories));
    } catch {}
  }, [customCategories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_DISHES, JSON.stringify(customDishes));
    } catch {}
  }, [customDishes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_UPDATED_DISHES, JSON.stringify(updatedDishesMap));
    } catch {}
  }, [updatedDishesMap]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DELETED_DISH_IDS, JSON.stringify(deletedDishIds));
    } catch {}
  }, [deletedDishIds]);

  // Unified list of dishes (backend + seller custom + seeded catalog, with edits/deletes applied)
  const dishes = useMemo(() => {
    const deletedSet = new Set(deletedDishIds.map(String));
    const mergedMap = new Map();

    const insertItem = (item) => {
      const norm = normalizeDish(item);
      const key = String(norm._id || norm.id);
      if (deletedSet.has(key)) return;
      const override = updatedDishesMap[key];
      const finalDish = override ? normalizeDish({ ...norm, ...override }) : norm;
      mergedMap.set(key, finalDish);
    };

    INITIAL_DISHES.forEach(insertItem);
    backendDishes.forEach(insertItem);
    customDishes.forEach(insertItem);

    return Array.from(mergedMap.values());
  }, [backendDishes, customDishes, updatedDishesMap, deletedDishIds]);

  // Unified list of categories including seller-added categories and dynamic subCategories from dishes
  const categories = useMemo(() => {
    const catMap = new Map();

    DEFAULT_CATEGORIES.forEach((cat) => {
      catMap.set(cat.slug, {
        ...cat,
        subCategories: [...(cat.subCategories || [])],
      });
    });

    customCategories.forEach((cat) => {
      const slug = cat.slug || slugifyCategory(cat.name);
      if (!catMap.has(slug)) {
        catMap.set(slug, {
          id: slug,
          slug,
          name: cat.name,
          subtitle: cat.subtitle || "Curated Kitchen Specialties",
          description:
            cat.description ||
            `Explore signature ${cat.name} selections prepared fresh by our partner chefs.`,
          image:
            cat.image ||
            "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=85",
          subCategories: [...(cat.subCategories || [])],
          featured: true,
          isCustom: true,
        });
      }
    });

    // Attach any newly created category or subCategory discovered on live/seller dishes
    dishes.forEach((dish) => {
      const slug = dish.categorySlug || slugifyCategory(dish.category);
      if (!slug) return;
      if (!catMap.has(slug)) {
        catMap.set(slug, {
          id: slug,
          slug,
          name: dish.category,
          subtitle: dish.subCategory || "Chef's Curated Selection",
          description: `Explore freshly prepared ${dish.category} dishes crafted by top kitchens.`,
          image:
            dish.image ||
            "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=85",
          subCategories: dish.subCategory ? [dish.subCategory] : [],
          featured: true,
          isCustom: true,
        });
      } else if (dish.subCategory) {
        const existing = catMap.get(slug);
        if (
          !existing.subCategories.some(
            (s) => s.toLowerCase() === dish.subCategory.toLowerCase()
          )
        ) {
          existing.subCategories.push(dish.subCategory);
        }
      }
    });

    return Array.from(catMap.values()).map((cat) => {
      const count = dishes.filter(
        (d) =>
          (d.categorySlug || slugifyCategory(d.category)) === cat.slug ||
          d.category.toLowerCase() === cat.name.toLowerCase()
      ).length;
      return { ...cat, dishCount: count };
    });
  }, [customCategories, dishes]);

  const addCategory = useCallback((newCat) => {
    const name = String(newCat?.name || "").trim();
    if (!name) return null;
    const slug = slugifyCategory(name);
    const created = {
      id: slug,
      slug,
      name,
      subtitle: newCat.subtitle?.trim() || "Chef's Curated Selection",
      description:
        newCat.description?.trim() ||
        `Discover freshly crafted ${name} selections from our partner kitchens.`,
      image:
        newCat.image?.trim() ||
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=85",
      subCategories: Array.isArray(newCat.subCategories)
        ? newCat.subCategories
        : newCat.initialSubCategory
        ? [newCat.initialSubCategory.trim()]
        : [],
      featured: true,
      isCustom: true,
    };

    setCustomCategories((prev) => {
      if (prev.some((c) => c.slug === slug)) return prev;
      return [...prev, created];
    });
    return created;
  }, []);

  const addDishToStorefront = useCallback((dishInput) => {
    const id =
      dishInput._id ||
      dishInput.id ||
      `seller-dish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const normalized = normalizeDish({ ...dishInput, id, _id: id });
    setCustomDishes((prev) => [normalized, ...prev]);
    return normalized;
  }, []);

  const updateDishInStorefront = useCallback((dishId, updates) => {
    const key = String(dishId);
    setUpdatedDishesMap((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || {}), ...updates },
    }));
    setCustomDishes((prev) =>
      prev.map((d) =>
        String(d._id || d.id) === key ? normalizeDish({ ...d, ...updates }) : d
      )
    );
  }, []);

  const removeDishFromStorefront = useCallback((dishId) => {
    const key = String(dishId);
    setDeletedDishIds((prev) => (prev.includes(key) ? prev : [...prev, key]));
    setCustomDishes((prev) =>
      prev.filter((d) => String(d._id || d.id) !== key)
    );
  }, []);

  const getCategoryBySlug = useCallback(
    (slug) => {
      if (!slug) return null;
      const target = slugifyCategory(slug);
      return (
        categories.find(
          (c) =>
            c.slug === target ||
            slugifyCategory(c.name) === target ||
            c.id === slug
        ) || null
      );
    },
    [categories]
  );

  const getDishesByCategory = useCallback(
    (slugOrName) => {
      if (!slugOrName || slugOrName === "all") return dishes;
      const targetSlug = slugifyCategory(slugOrName);
      return dishes.filter(
        (d) =>
          slugifyCategory(d.category) === targetSlug ||
          d.categorySlug === targetSlug ||
          d.category.toLowerCase().includes(String(slugOrName).toLowerCase())
      );
    },
    [dishes]
  );

  const value = {
    categories,
    dishes,
    restaurants,
    loading,
    refreshCatalog,
    addCategory,
    addDishToStorefront,
    updateDishInStorefront,
    removeDishFromStorefront,
    getCategoryBySlug,
    getDishesByCategory,
  };

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu must be used within a MenuProvider");
  return ctx;
}

export default MenuContext;
