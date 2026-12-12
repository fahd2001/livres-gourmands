// Règles du panier : fonctions pures (aucun React), testées dans src/lib/cart.test.js.

/** Quantité maximale permise pour un livre : son stock, plafonné à 20 (même limite que l'API). */
export const MAX_PER_BOOK = 20;
export const maxFor = (book) => Math.min(Number.isFinite(book?.stock) ? book.stock : MAX_PER_BOOK, MAX_PER_BOOK);

/**
 * Ajoute un livre. Renvoie le nouveau panier et la quantité réellement ajoutée :
 * on ne dépasse jamais le stock.
 */
export function addItem(items, book, quantity = 1) {
  const existing = items.find((i) => i.id === book.id);
  const current = existing?.quantity ?? 0;
  const next = Math.min(current + quantity, maxFor(book));
  const added = next - current;
  if (added <= 0) return { items, added: 0 };
  const line = { id: book.id, titre: book.titre, auteur: book.auteur, prix: Number(book.prix), stock: book.stock, imageUrl: book.imageUrl, quantity: next };
  return {
    items: existing ? items.map((i) => (i.id === book.id ? line : i)) : [...items, line],
    added,
  };
}

/** Fixe la quantité, bornée entre 1 et le stock. Une valeur invalide ne change rien. */
export function setQuantity(items, id, quantity) {
  const q = Math.trunc(Number(quantity));
  if (!Number.isFinite(q) || q < 1) return items;
  return items.map((i) => (i.id === id ? { ...i, quantity: Math.min(q, maxFor(i)) } : i));
}

export const removeItem = (items, id) => items.filter((i) => i.id !== id);

export function totals(items) {
  return {
    count: items.reduce((s, i) => s + i.quantity, 0),
    // Calcul en cents pour éviter les erreurs d'arrondi (0,1 + 0,2 ≠ 0,3 en JavaScript).
    price: items.reduce((s, i) => s + Math.round(Number(i.prix) * 100) * i.quantity, 0) / 100,
  };
}
