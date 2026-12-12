// src/pages/NotFoundPage.jsx
import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="container my-5 text-center lg-empty-page">
      <p className="lg-404" aria-hidden="true">404</p>
      <h1 className="h2">Cette page n'existe pas</h1>
      <p className="text-muted">Le lien est peut-être erroné, ou la page a été déplacée.</p>
      <Link to="/" className="btn lg-btn-primary">Retour au catalogue</Link>
    </div>
  );
}

export default NotFoundPage;
