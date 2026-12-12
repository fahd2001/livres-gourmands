import axios from "axios";
import { IS_DEMO, demoAdapter } from "../demo/demoMode";

// Un seul client pour toute l'application. L'adresse de l'API vient de .env (VITE_API_BASE_URL).
const api = axios.create({
  ...(IS_DEMO ? { adapter: demoAdapter } : {}),
  baseURL: `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3000"}/api`,
  timeout: 10000,
});

// Ajoute le jeton de connexion, s'il existe, à chaque requête.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Message lisible pour l'utilisateur, quelle que soit la forme de l'erreur. */
export function errorMessage(err, fallback = "Une erreur est survenue. Réessayez.") {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.code === "ECONNABORTED" || !err?.response) return "Le serveur ne répond pas. Vérifiez votre connexion.";
  return fallback;
}

export const getOuvrages = () => api.get("/ouvrages").then((r) => r.data);
export const getOuvrage = (id) => api.get(`/ouvrages/${id}`).then((r) => r.data);
export const login = (email, password) => api.post("/auth/login", { email, password }).then((r) => r.data);
export const register = (nom, email, password) => api.post("/auth/register", { nom, email, password }).then((r) => r.data);
export const createCheckoutSession = (items) =>
  api.post("/payment/create-checkout-session", { items }).then((r) => r.data);
