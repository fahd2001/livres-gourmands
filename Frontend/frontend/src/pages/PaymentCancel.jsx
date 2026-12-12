// src/pages/PaymentCancel.jsx
import { Link } from "react-router-dom";

function PaymentCancel() {
  return (
    <div className="container my-5 text-center lg-empty-page">
      <h1 className="h2">Paiement annulé</h1>
      <p className="text-muted">Aucun montant n'a été prélevé. Votre panier est conservé.</p>
      <Link className="btn lg-btn-primary mt-2" to="/paiement">Réessayer le paiement</Link>
      <Link className="btn btn-link mt-2" to="/panier">Retour au panier</Link>
    </div>
  );
}

export default PaymentCancel;
