import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { errorMessage, register } from "../api/client";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Mêmes règles que le serveur, vérifiées avant l'envoi pour un retour immédiat. */
function validate({ nom, email, password, confirm }) {
  const errors = {};
  if (!nom.trim()) errors.nom = "Indiquez votre nom.";
  if (!EMAIL_RE.test(email.trim())) errors.email = "Adresse email invalide.";
  if (password.length < 8) errors.password = "Au moins 8 caractères.";
  if (confirm !== password) errors.confirm = "Les deux mots de passe ne correspondent pas.";
  return errors;
}

function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ nom: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    setServerError("");
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await register(form.nom.trim(), form.email.trim(), form.password);
      navigate("/login", { replace: true, state: { email: form.email.trim(), registered: true, from: location.state?.from } });
    } catch (err) {
      setServerError(errorMessage(err, "Inscription impossible."));
      setLoading(false);
    }
  };

  const field = (key, label, type, autoComplete, hint) => (
    <div className="mb-3">
      <label htmlFor={key} className="form-label">{label}</label>
      <input id={key} type={type} autoComplete={autoComplete} value={form[key]} onChange={set(key)}
        className={`form-control${errors[key] ? " is-invalid" : ""}`}
        aria-invalid={Boolean(errors[key])} aria-describedby={`${key}-help`} />
      <div id={`${key}-help`} className={errors[key] ? "invalid-feedback" : "form-text"}>{errors[key] || hint}</div>
    </div>
  );

  return (
    <div className="container lg-auth">
      <div className="card lg-auth-card">
        <h1 className="h3 text-center mb-3">Créer un compte</h1>
        <form onSubmit={handleRegister} noValidate>
          {field("nom", "Nom complet", "text", "name")}
          {field("email", "Adresse email", "email", "email")}
          {field("password", "Mot de passe", "password", "new-password", "Au moins 8 caractères.")}
          {field("confirm", "Confirmer le mot de passe", "password", "new-password")}
          {serverError && <div className="alert alert-danger small" role="alert">{serverError}</div>}
          <button className="btn lg-btn-primary w-100" disabled={loading}>{loading ? "Création…" : "Créer mon compte"}</button>
        </form>
        <p className="text-center mt-3 mb-0 small">Déjà un compte ? <Link to="/login">Se connecter</Link></p>
      </div>
    </div>
  );
}

export default RegisterPage;
