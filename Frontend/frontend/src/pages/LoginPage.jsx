import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { errorMessage, login as apiLogin } from "../api/client";

function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const notify = useToast();
  // Page d'où l'on vient (ex. /paiement) et adresse déjà saisie à l'inscription.
  const from = location.state?.from || "/";
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiLogin(email.trim(), password);
      // Le panier est conservé : le client retrouve ce qu'il avait choisi avant de se connecter.
      login(data.user, data.token);
      notify(`Bienvenue, ${data.user.nom.split(" ")[0]} !`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Connexion impossible."));
      setLoading(false);
    }
  };

  return (
    <div className="container lg-auth">
      <div className="card lg-auth-card">
        <h1 className="h3 text-center mb-1">Connexion</h1>
        {location.state?.reason === "paiement" && (
          <p className="text-center text-muted small mb-0">Connectez-vous pour finaliser votre commande.</p>
        )}
        {location.state?.registered && (
          <div className="alert alert-success small mt-3 mb-0" role="status">Compte créé. Vous pouvez maintenant vous connecter.</div>
        )}

        <form onSubmit={handleLogin} className="mt-3" noValidate={false}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Adresse email</label>
            <input id="email" type="email" autoComplete="email" className="form-control" value={email}
              onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">Mot de passe</label>
            <input id="password" type="password" autoComplete="current-password" className="form-control" value={password}
              onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <div className="alert alert-danger small" role="alert">{error}</div>}
          <button className="btn lg-btn-primary w-100" disabled={loading}>{loading ? "Connexion…" : "Se connecter"}</button>
        </form>

        <p className="text-center mt-3 mb-0 small">
          Pas de compte ? <Link to="/register" state={{ from }}>Créer un compte</Link>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
