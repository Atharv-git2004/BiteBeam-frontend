import React, {
  createContext,
  useContext,
  useReducer,
  useMemo,
  useCallback,
} from "react";

const CartContext = createContext(null);

const getBaseDishId = (dish) => String(dish?._id || dish?.id || "");
const getCartItemKey = (dish, selectedPortion, selectedAddOns = []) => {
  const baseId = getBaseDishId(dish);
  const portionPart = selectedPortion ? `:${selectedPortion}` : "";
  const addOnsPart =
    Array.isArray(selectedAddOns) && selectedAddOns.length > 0
      ? `:${selectedAddOns.map((a) => a.name).sort().join("+")}`
      : "";
  return `${baseId}${portionPart}${addOnsPart}`;
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case "ADD_ITEM": {
      const {
        dish,
        restaurantId,
        restaurantName,
        selectedPortion = null,
        selectedAddOns = [],
        unitPrice = null,
        quantityToAdd = 1,
      } = action.payload;

      const cartKey = getCartItemKey(dish, selectedPortion, selectedAddOns);
      const effectivePrice =
        typeof unitPrice === "number" ? unitPrice : Number(dish.price || 0);

      const normalizedDish = {
        ...dish,
        price: effectivePrice,
        basePrice: Number(dish.price || 0),
        selectedPortion,
        selectedAddOns,
        cartKey,
      };

      const existing = state.items.find(
        (item) => (item.cartKey || getBaseDishId(item.dish)) === cartKey
      );

      if (existing) {
        return {
          ...state,
          items: state.items.map((item) =>
            (item.cartKey || getBaseDishId(item.dish)) === cartKey
              ? { ...item, quantity: item.quantity + quantityToAdd }
              : item
          ),
        };
      }

      return {
        ...state,
        items: [
          ...state.items,
          {
            cartKey,
            dish: normalizedDish,
            quantity: quantityToAdd,
            restaurantId: restaurantId || dish.restaurantId || dish.restaurant?._id,
            restaurantName:
              restaurantName || dish.restaurantName || dish.restaurant?.name || "BiteBeam Kitchen",
          },
        ],
      };
    }

    case "REMOVE_ITEM": {
      const targetKey = String(action.payload.dishId || "");
      const existing = state.items.find(
        (item) =>
          item.cartKey === targetKey || getBaseDishId(item.dish) === targetKey
      );
      if (existing && existing.quantity > 1) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.cartKey === targetKey || getBaseDishId(item.dish) === targetKey
              ? { ...item, quantity: item.quantity - 1 }
              : item
          ),
        };
      }
      return {
        ...state,
        items: state.items.filter(
          (item) =>
            item.cartKey !== targetKey && getBaseDishId(item.dish) !== targetKey
        ),
      };
    }

    case "UPDATE_QUANTITY": {
      const targetKey = String(action.payload.dishId || "");
      if (action.payload.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter(
            (item) =>
              item.cartKey !== targetKey && getBaseDishId(item.dish) !== targetKey
          ),
        };
      }
      return {
        ...state,
        items: state.items.map((item) =>
          item.cartKey === targetKey || getBaseDishId(item.dish) === targetKey
            ? { ...item, quantity: action.payload.quantity }
            : item
        ),
      };
    }

    case "CLEAR_CART":
      return { ...state, items: [] };

    case "PLACE_ORDER": {
      const order = {
        id: `BB-${Date.now().toString(36).toUpperCase()}`,
        items: [...state.items],
        total: state.items.reduce(
          (sum, item) => sum + Number(item.dish.price || 0) * item.quantity,
          0
        ),
        placedAt: new Date().toISOString(),
        status: "confirmed",
        estimatedDelivery: "25-35 mins",
      };
      return {
        ...state,
        items: [],
        orders: [order, ...state.orders],
      };
    }

    default:
      return state;
  }
};

const initialState = {
  items: [],
  orders: [],
};

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const totalItems = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items]
  );

  const totalPrice = useMemo(
    () =>
      state.items.reduce(
        (sum, item) => sum + Number(item.dish.price || 0) * item.quantity,
        0
      ),
    [state.items]
  );

  const getItemQuantity = useCallback(
    (dishId) => {
      const targetId = String(dishId || "");
      const matching = state.items.filter(
        (item) =>
          item.cartKey === targetId || getBaseDishId(item.dish) === targetId
      );
      return matching.reduce((sum, item) => sum + item.quantity, 0);
    },
    [state.items]
  );

  const addItem = useCallback((dish, restaurantId, restaurantName, options = {}) => {
    dispatch({
      type: "ADD_ITEM",
      payload: {
        dish,
        restaurantId,
        restaurantName,
        selectedPortion: options?.selectedPortion || null,
        selectedAddOns: options?.selectedAddOns || [],
        unitPrice: options?.unitPrice ?? null,
        quantityToAdd: options?.quantity || 1,
      },
    });
  }, []);

  const removeItem = useCallback((dishId) => {
    dispatch({ type: "REMOVE_ITEM", payload: { dishId } });
  }, []);

  const updateQuantity = useCallback((dishId, quantity) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { dishId, quantity } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
  }, []);

  const placeOrder = useCallback(() => {
    dispatch({ type: "PLACE_ORDER" });
  }, []);

  const value = useMemo(
    () => ({
      items: state.items,
      orders: state.orders,
      totalItems,
      totalPrice,
      getItemQuantity,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      placeOrder,
    }),
    [
      state.items,
      state.orders,
      totalItems,
      totalPrice,
      getItemQuantity,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      placeOrder,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

export default CartContext;
