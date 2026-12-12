// src/components/BookCard.jsx
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatPrice } from "../lib/format";
import Stars from "./Stars";
import StockBadge from "./StockBadge";

function BookCard({ livre }) {
  const { addToCart, items } = useCart();
  const notify = useToast();
  const inCart = items.find((i) => i.id === livre.id)?.quantity ?? 0;
  const soldOut = livre.stock === 0;

  const handleAdd = () => {
    const added = addToCart(livre, 1);
    if (added) notify(`« ${livre.titre} » ajouté au panier.`);
    else notify(`Stock atteint pour « ${livre.titre} ».`, "warning");
  };

  return (
    <article className="card h-100 lg-book">
      <Link to={`/produit/${livre.id}`} className="lg-book-cover" tabIndex={-1} aria-hidden="true">
        <img src={livre.imageUrl} alt="" loading="lazy" />
      </Link>
      <div className="card-body d-flex flex-column">
        <p className="lg-book-cat">{livre.categorie}</p>
        <h2 className="h5 card-title mb-1">
          <Link to={`/produit/${livre.id}`} className="stretched-link-off lg-book-title">{livre.titre}</Link>
        </h2>
        <p className="text-muted small mb-2">{livre.auteur}</p>
        <Stars note={livre.noteMoyenne} nbAvis={livre.nbAvis} />
        <div className="mt-auto pt-3 d-flex justify-content-between align-items-end gap-2">
          <div>
            <div className="lg-price">{formatPrice(livre.prix)}</div>
            <StockBadge stock={livre.stock} />
          </div>
          <button type="button" className="btn btn-sm lg-btn-add" onClick={handleAdd} disabled={soldOut}
            aria-label={`Ajouter « ${livre.titre} » au panier`}>
            {soldOut ? "Épuisé" : inCart ? `Ajouter (${inCart})` : "Ajouter"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default BookCard;
