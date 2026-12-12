import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { createCheckoutSession, errorMessage } from "../api/client";
import { formatPrice } from "../lib/format";

function PaiementPage() {
  const { items, totalPrice, totalItems } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (items.length === 0) {
    return (
      <div className="container my-5 text-center lg-empty-page">
        <h1 className="h2">Rien à payer pour l'instant</h1>
        <p className="text-muted">Votre panier est vide.</p>
        <Link to="/" className="btn lg-btn-primary">Voir le catalogue</Link>
      </div>
    );
  }

  const handleStripePayment = async () => {
    setLoading(true);
    setError(null);
    try {
      // On n'envoie que l'identifiant et la quantité : le serveur relit le prix dans la base.
      const data = await createCheckoutSession(items.map(({ id, quantity }) => ({ id, quantity })));
      if (!data.url) throw new Error("Réponse du serveur de paiement invalide.");
      // Stripe Checkout héberge la page de carte : aucune donnée bancaire ne passe par notre serveur.
      window.location.assign(data.url);
    } catch (err) {
      setError(errorMessage(err, "Le paiement n'a pas pu démarrer."));
      setLoading(false);
    }
  };

  return (
    <div className="container my-4" style={{ maxWidth: 760 }}>
      <h1 className="mb-1">Paiement</h1>
      <p className="text-muted">Commande au nom de {user.nom} ({user.email})</p>

      <ul className="list-group mb-3">
        {items.map((item) => (
          <li key={item.id} className="list-group-item d-flex justify-content-between">
            <span>{item.titre} <span className="text-muted">× {item.quantity}</span></span>
            <strong>{formatPrice(item.prix * item.quantity)}</strong>
          </li>
        ))}
        <li className="list-group-item d-flex justify-content-between lg-total">
          <span>Total ({totalItems} article{totalItems > 1 ? "s" : ""})</span>
          <span>{formatPrice(totalPrice)}</span>
        </li>
      </ul>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="d-flex flex-wrap gap-2 align-items-center">
        <button type="button" className="btn btn-lg lg-btn-primary" onClick={handleStripePayment} disabled={loading}>
          {loading ? "Redirection vers Stripe…" : `Payer ${formatPrice(totalPrice)} avec Stripe`}
        </button>
        <Link to="/panier" className="btn btn-link">Modifier le panier</Link>
      </div>
      <p className="small text-muted mt-3">
        Paiement sécurisé par Stripe. Carte de test : 4242 4242 4242 4242, date future, n'importe quel CVC.
      </p>
    </div>
  );
}

export default PaiementPage;
