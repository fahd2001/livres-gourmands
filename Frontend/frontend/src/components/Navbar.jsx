// src/components/Navbar.jsx
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

function Navbar() {
  const { totalItems, clearCart } = useCart();
  const { user, logout } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    // Sur un appareil partagé, le client suivant ne doit pas voir le panier du précédent.
    clearCart();
    logout();
    notify("Vous êtes déconnecté.", "info");
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-md lg-nav">
      <div className="container">
        <Link className="navbar-brand lg-brand" to="/">Livres Gourmands</Link>

        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav"
          aria-controls="navbarNav" aria-expanded="false" aria-label="Ouvrir le menu">
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-md-center gap-md-1">
            <li className="nav-item"><NavLink end className="nav-link" to="/">Catalogue</NavLink></li>

            {user ? (
              <>
                <li className="nav-item"><span className="nav-link disabled lg-hello">Bonjour, {user.nom.split(" ")[0]}</span></li>
                <li className="nav-item">
                  <button type="button" className="btn btn-link nav-link" onClick={handleLogout}>Déconnexion</button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item"><NavLink className="nav-link" to="/login">Connexion</NavLink></li>
                <li className="nav-item"><NavLink className="nav-link" to="/register">Inscription</NavLink></li>
              </>
            )}

            <li className="nav-item">
              <NavLink className="nav-link lg-cart-link" to="/panier" aria-label={`Panier, ${totalItems} article${totalItems > 1 ? "s" : ""}`}>
                Panier <span className="badge rounded-pill lg-cart-count">{totalItems}</span>
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
