// src/pages/HomePage.jsx
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import BookCard from "../components/BookCard";
import { useBooks } from "../lib/useBooks";
import { SORTS, categoriesOf, filterBooks } from "../lib/catalog";

function HomePage() {
  const { books, loading, error, reload } = useBooks();
  // Les filtres vivent dans l'adresse (?q=pain&categorie=Boulangerie) : on peut partager ou recharger la recherche.
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const categorie = params.get("categorie") ?? "";
  const tri = SORTS[params.get("tri")] ? params.get("tri") : "pertinence";

  const categories = useMemo(() => categoriesOf(books), [books]);
  const results = useMemo(() => filterBooks(books, { q, categorie, tri }), [books, q, categorie, tri]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <>
      <section className="lg-hero">
        <div className="container">
          <h1>Des livres pour cuisiner mieux, chaque jour</h1>
          <p className="lead mb-0">Boulangerie, pâtisserie, cuisine du monde : choisissez, payez en ligne, cuisinez.</p>
        </div>
      </section>

      <div className="container my-4">
        <form className="lg-filters" role="search" onSubmit={(e) => e.preventDefault()}>
          <div className="lg-search">
            <label htmlFor="q" className="form-label">Rechercher</label>
            <input id="q" type="search" className="form-control" placeholder="Titre, auteur, ingrédient…"
              value={q} onChange={(e) => update("q", e.target.value)} />
          </div>
          <div>
            <label htmlFor="cat" className="form-label">Catégorie</label>
            <select id="cat" className="form-select" value={categorie} onChange={(e) => update("categorie", e.target.value)}>
              <option value="">Toutes</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="tri" className="form-label">Trier par</label>
            <select id="tri" className="form-select" value={tri} onChange={(e) => update("tri", e.target.value === "pertinence" ? "" : e.target.value)}>
              {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
          </div>
        </form>

        {loading && (
          <div className="row g-4 mt-1" aria-busy="true" aria-label="Chargement du catalogue">
            {[1, 2, 3].map((i) => <div key={i} className="col-sm-6 col-lg-4"><div className="lg-skeleton" /></div>)}
          </div>
        )}

        {error && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center mt-3" role="alert">
            {error}
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={reload}>Réessayer</button>
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="text-muted mt-3" aria-live="polite">
              {results.length} livre{results.length > 1 ? "s" : ""}
              {(q || categorie) && " correspondant à votre recherche"}
            </p>
            {results.length === 0 ? (
              <div className="lg-empty">
                <p className="mb-2">Aucun livre ne correspond à votre recherche.</p>
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setParams({}, { replace: true })}>
                  Effacer les filtres
                </button>
              </div>
            ) : (
              <div className="row g-4">
                {results.map((livre) => (
                  <div key={livre.id} className="col-sm-6 col-lg-4"><BookCard livre={livre} /></div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

export default HomePage;
