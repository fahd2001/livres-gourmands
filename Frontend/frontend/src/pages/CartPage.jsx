// src/pages/CartPage.jsx
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatPrice } from "../lib/format";
import { maxFor } from "../lib/cart";
import QuantityStepper from "../components/QuantityStepper";

function CartPage() {
  const { items, updateQuantity, removeFromCart, clearCart, totalItems, totalPrice } = useCart();
  const notify = useToast();

  if (items.length === 0) {
    return (
      <div className="container my-5 text-center lg-empty-page">
        <h1 className="h2">Votre panier est vide</h1>
        <p className="text-muted">Parcourez le catalogue et ajoutez les livres qui vous font envie.</p>
        <Link to="/" className="btn lg-btn-primary">Voir le catalogue</Link>
      </div>
    );
  }

  return (
    <div className="container my-4">
      <h1 className="mb-4">Votre panier</h1>
      <div className="row g-4 align-items-start">
        <div className="col-lg-8">
          <ul className="list-unstyled lg-cart-list">
            {items.map((livre) => (
              <li key={livre.id} className="lg-cart-line">
                <Link to={`/produit/${livre.id}`} className="lg-cart-thumb" tabIndex={-1} aria-hidden="true">
                  {livre.imageUrl && <img src={livre.imageUrl} alt="" />}
                </Link>
                <div className="flex-grow-1">
                  <Link to={`/produit/${livre.id}`} className="fw-semibold lg-book-title">{livre.titre}</Link>
                  <div className="small text-muted">{livre.auteur} · {formatPrice(livre.prix)} l'unité</div>
                  {livre.quantity >= maxFor(livre) && <div className="small text-warning-emphasis">Quantité maximale disponible atteinte</div>}
                  <button type="button" className="btn btn-link btn-sm p-0 mt-1 text-danger"
                    onClick={() => { removeFromCart(livre.id); notify(`« ${livre.titre} » retiré du panier.`, "info"); }}>
                    Retirer
                  </button>
                </div>
                <div className="lg-cart-qty">
                  <QuantityStepper value={livre.quantity} max={maxFor(livre)} size="sm"
                    label={`Quantité pour « ${livre.titre} »`} onChange={(q) => updateQuantity(livre.id, q)} />
                </div>
                <div className="lg-cart-sub">{formatPrice(Number(livre.prix) * livre.quantity)}</div>
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn-link text-secondary p-0" onClick={() => { clearCart(); notify("Panier vidé.", "info"); }}>
            Vider le panier
          </button>
        </div>

        <aside className="col-lg-4">
          <div className="lg-summary">
            <h2 className="h5">Récapitulatif</h2>
            <dl className="mb-3">
              <div className="d-flex justify-content-between"><dt className="fw-normal">Articles</dt><dd className="mb-0">{totalItems}</dd></div>
              <div className="d-flex justify-content-between lg-total"><dt>Total</dt><dd className="mb-0">{formatPrice(totalPrice)}</dd></div>
            </dl>
            <Link to="/paiement" className="btn btn-lg w-100 lg-btn-primary">Passer à la caisse</Link>
            <Link to="/" className="btn btn-link w-100 mt-1">Continuer mes achats</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default CartPage;
