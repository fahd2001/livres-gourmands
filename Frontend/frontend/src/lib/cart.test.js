import { describe, expect, it } from "vitest";
import { addItem, maxFor, removeItem, setQuantity, totals } from "./cart";

const livre = { id: 1, titre: "Pains du monde", prix: 34.95, stock: 3 };

describe("Panier", () => {
  it("ajoute un livre puis cumule les quantités", () => {
    let { items, added } = addItem([], livre, 1);
    expect(added).toBe(1);
    ({ items } = addItem(items, livre, 1));
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it("ne dépasse jamais le stock et indique ce qui a vraiment été ajouté", () => {
    const { items, added } = addItem([], livre, 5);
    expect(items[0].quantity).toBe(3);
    expect(added).toBe(3);
    expect(addItem(items, livre, 1).added).toBe(0);
  });

  it("plafonne à 20 exemplaires, comme l'API", () => {
    expect(maxFor({ stock: 100 })).toBe(20);
    expect(maxFor({})).toBe(20);
  });

  it("borne la quantité saisie et ignore une saisie invalide", () => {
    const { items } = addItem([], livre, 1);
    expect(setQuantity(items, 1, 99)[0].quantity).toBe(3);
    expect(setQuantity(items, 1, "")).toBe(items);
    expect(setQuantity(items, 1, 0)).toBe(items);
    expect(setQuantity(items, 1, "2.7")[0].quantity).toBe(2);
  });

  it("calcule le total au cent près", () => {
    const items = [
      { id: 1, prix: 0.1, quantity: 1 },
      { id: 2, prix: 0.2, quantity: 1 },
      { id: 3, prix: 29.5, quantity: 3 },
    ];
    expect(totals(items)).toEqual({ count: 5, price: 88.8 });
    expect(totals(removeItem(items, 3)).price).toBe(0.3);
  });
});
