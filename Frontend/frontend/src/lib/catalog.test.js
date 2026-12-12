import { describe, expect, it } from "vitest";
import { categoriesOf, filterBooks, similarBooks } from "./catalog";

const books = [
  { id: 1, titre: "Pains du monde", auteur: "Élise Martin", categorie: "Boulangerie", prix: 34.95, noteMoyenne: 4.6, description: "Levains et focaccias" },
  { id: 2, titre: "Desserts sans gluten", auteur: "Camille Roy", categorie: "Pâtisserie", prix: 29.5, noteMoyenne: 4.4, description: "Tartes et gâteaux" },
  { id: 3, titre: "L'art du croissant", auteur: "Élise Martin", categorie: "Pâtisserie", prix: 42, noteMoyenne: 4.9, description: "Feuilletage" },
];

describe("Catalogue", () => {
  it("trouve un livre sans tenir compte des accents ni des majuscules", () => {
    expect(filterBooks(books, { q: "PATISSERIE" }).map((b) => b.id)).toEqual([2, 3]);
    expect(filterBooks(books, { q: "elise" }).map((b) => b.id)).toEqual([1, 3]);
  });

  it("exige que tous les mots de la recherche correspondent", () => {
    expect(filterBooks(books, { q: "elise croissant" }).map((b) => b.id)).toEqual([3]);
  });

  it("filtre par catégorie et trie", () => {
    expect(filterBooks(books, { categorie: "Pâtisserie", tri: "prix-asc" }).map((b) => b.id)).toEqual([2, 3]);
    expect(filterBooks(books, { tri: "note" })[0].id).toBe(3);
    expect(filterBooks(books, { tri: "titre" }).map((b) => b.id)).toEqual([2, 3, 1]);
  });

  it("liste les catégories et les livres similaires", () => {
    expect(categoriesOf(books)).toEqual(["Boulangerie", "Pâtisserie"]);
    expect(similarBooks(books, books[1]).map((b) => b.id)).toEqual([3]);
  });
});
