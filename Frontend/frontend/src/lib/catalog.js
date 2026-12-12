// Recherche, filtre et tri du catalogue : fonctions pures, testées dans src/lib/catalog.test.js.

/** Enlève les accents et met en minuscules : « Pâtisserie » trouve « patisserie ». */
export const normalize = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export const SORTS = {
  pertinence: { label: "Pertinence", fn: null },
  "prix-asc": { label: "Prix croissant", fn: (a, b) => a.prix - b.prix },
  "prix-desc": { label: "Prix décroissant", fn: (a, b) => b.prix - a.prix },
  note: { label: "Mieux notés", fn: (a, b) => (b.noteMoyenne ?? 0) - (a.noteMoyenne ?? 0) },
  titre: { label: "Titre (A à Z)", fn: (a, b) => a.titre.localeCompare(b.titre, "fr") },
};

export function categoriesOf(books) {
  return [...new Set(books.map((b) => b.categorie).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
}

export function filterBooks(books, { q = "", categorie = "", tri = "pertinence" } = {}) {
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  const result = books.filter((b) => {
    if (categorie && b.categorie !== categorie) return false;
    const haystack = normalize(`${b.titre} ${b.auteur} ${b.description} ${b.categorie}`);
    return terms.every((t) => haystack.includes(t));
  });
  const sort = SORTS[tri]?.fn;
  return sort ? [...result].sort(sort) : result;
}

/** Livres de la même catégorie, sans le livre affiché. */
export function similarBooks(books, book, max = 3) {
  return books.filter((b) => b.id !== book.id && b.categorie === book.categorie).slice(0, max);
}
