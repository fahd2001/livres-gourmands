// src/pages/PaymentSuccess.jsx
function PaymentSuccess() {
  return (
    <div className="container text-center mt-5">
      <h1>Paiement réussi 🎉</h1>
      <p>Merci pour votre achat !</p>
      {import.meta.env.VITE_DEMO === "true" && (
        <p className="text-muted small">Mode démo : le paiement Stripe nécessite le serveur du projet, il est donc simulé ici.</p>
      )}

      <a className="btn btn-primary mt-3" href={import.meta.env.BASE_URL}>
        Retour à l'accueil
      </a>
    </div>
  );
}

export default PaymentSuccess;

