import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { errorMessage, getOuvrage } from "../api/client";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatPrice } from "../lib/format";
import { maxFor } from "../lib/cart";
import { similarBooks } from "../lib/catalog";
import { useBooks } from "../lib/useBooks";
import QuantityStepper from "../components/QuantityStepper";
import Stars from "../components/Stars";
import StockBadge from "../components/StockBadge";
import BookCard from "../components/BookCard";

// La clé force un état neuf à chaque changement de livre (ex. clic sur « Dans la même catégorie »).
export default function ProductRoute() {
  const { id } = useParams();
  return <ProductPage key={id} id={id} />;
}

function ProductPage({ id }) {
  const [state, setState] = useState({ livre: null, loading: true, error: "" });
  const [quantity, setQuantity] = useState(1);
  const { addToCart, items } = useCart();
  const { books } = useBooks();
  const notify = useToast();

  useEffect(() => {
    let alive = true;
    getOuvrage(id)
      .then((livre) => alive && setState({ livre, loading: false, error: "" }))
      .catch((err) => alive && setState({ livre: null, loading: false, error: errorMessage(err, "Ouvrage introuvable.") }));
    return () => { alive = false; };
  }, [id]);

  const { livre, loading, error } = state;
  if (loading) return <div className="container my-5"><div className="lg-skeleton lg-skeleton-lg" aria-busy="true" /></div>;
  if (error) {
    return (
      <div className="container my-5 text-center">
        <h1 className="h3">Ce livre est introuvable</h1>
        <p className="text-muted">{error}</p>
        <Link to="/" className="btn lg-btn-primary">Retour au catalogue</Link>
      </div>
    );
  }

  const inCart = items.find((i) => i.id === livre.id)?.quantity ?? 0;
  const remaining = Math.max(0, maxFor(livre) - inCart);
  const handleAdd = () => {
    const added = addToCart(livre, quantity);
    if (added === quantity) notify(`${added} × « ${livre.titre} » ajouté${added > 1 ? "s" : ""} au panier.`);
    else if (added > 0) notify(`Seulement ${added} ajouté${added > 1 ? "s" : ""} : stock atteint.`, "warning");
    else notify("Vous avez déjà tout le stock disponible dans votre panier.", "warning");
    setQuantity(1);
  };
  const similar = similarBooks(books, livre);

  return (
    <div className="container my-4">
      <nav aria-label="Fil d'Ariane">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item"><Link to="/">Catalogue</Link></li>
          <li className="breadcrumb-item"><Link to={`/?categorie=${encodeURIComponent(livre.categorie)}`}>{livre.categorie}</Link></li>
          <li className="breadcrumb-item active" aria-current="page">{livre.titre}</li>
        </ol>
      </nav>

      <div className="row g-4 g-lg-5 align-items-start">
        <div className="col-md-5">
          <img src={livre.imageUrl} alt={`Couverture de « ${livre.titre} »`} className="img-fluid lg-product-cover" />
        </div>
        <div className="col-md-7">
          <p className="lg-book-cat mb-1">{livre.categorie}</p>
          <h1 className="lg-product-title">{livre.titre}</h1>
          <p className="text-muted fs-5 mb-2">{livre.auteur}</p>
          <Stars note={livre.noteMoyenne} nbAvis={livre.nbAvis} />
          <p className="fs-5 lh-base mt-3">{livre.description}</p>

          <div className="lg-buybox mt-4">
            <div className="d-flex align-items-baseline gap-3 mb-3">
              <span className="lg-price lg-price-lg">{formatPrice(livre.prix)}</span>
              <StockBadge stock={livre.stock} />
            </div>
            {remaining > 0 ? (
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <QuantityStepper value={quantity} max={remaining} onChange={setQuantity} />
                <button type="button" className="btn btn-lg lg-btn-primary" onClick={handleAdd}>Ajouter au panier</button>
              </div>
            ) : (
              <p className="mb-0 text-muted">
                {livre.stock === 0 ? "Ce livre est épuisé pour le moment." : "Tout le stock disponible est déjà dans votre panier."}
              </p>
            )}
            {inCart > 0 && (
              <p className="small mt-3 mb-0">Déjà {inCart} dans votre panier · <Link to="/panier">Voir le panier</Link></p>
            )}
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-5">
          <h2 className="h4 mb-3">Dans la même catégorie</h2>
          <div className="row g-4">
            {similar.map((b) => <div key={b.id} className="col-sm-6 col-lg-4"><BookCard livre={b} /></div>)}
          </div>
        </section>
      )}
    </div>
  );
}

