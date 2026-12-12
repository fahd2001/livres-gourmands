// src/pages/PaymentSuccess.jsx
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function PaymentSuccess() {
  const { clearCart } = useCart();
  const done = useRef(false);

  // La commande est payée : on vide le panier (une seule fois, même en mode strict de React).
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    clearCart();
  }, [clearCart]);

  return (
    <div className="container my-5 text-center lg-empty-page">
      <div className="lg-check" aria-hidden="true">✓</div>
      <h1 className="h2">Merci, votre paiement est confirmé</h1>
      <p className="text-muted">Vous recevrez un reçu de Stripe par courriel.</p>
      {import.meta.env.VITE_DEMO === "true" && (
        <p className="small text-muted">Mode démo : aucun paiement réel n'a été effectué.</p>
      )}
      <Link className="btn lg-btn-primary mt-2" to="/">Retour au catalogue</Link>
    </div>
  );
}

export default PaymentSuccess;
