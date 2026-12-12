// src/context/CartContext.jsx
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { addItem, removeItem, setQuantity, totals } from "../lib/cart";

const CartContext = createContext(null);
const KEY = "cart";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);

  // Sauvegarde automatique : le panier survit au rechargement de la page.
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => {
    const { count, price } = totals(items);
    return {
      items,
      totalItems: count,
      totalPrice: price,
      /** Renvoie la quantité réellement ajoutée (0 si le stock est atteint). */
      addToCart: (book, quantity = 1) => {
        const r = addItem(items, book, quantity);
        setItems(r.items);
        return r.added;
      },
      updateQuantity: (id, quantity) => setItems((prev) => setQuantity(prev, id, quantity)),
      removeFromCart: (id) => setItems((prev) => removeItem(prev, id)),
      clearCart: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart doit être utilisé dans <CartProvider>");
  return ctx;
}
