// Mode démo (VITE_DEMO=true) : l'application tourne sans serveur, sur GitHub Pages.
// - Catalogue : données d'exemple servies par un adaptateur axios
// - Inscription / connexion : comptes gardés dans le localStorage du visiteur
// - Paiement : Stripe exige un serveur, la démo renvoie directement vers la page de succès

export const IS_DEMO = import.meta.env.VITE_DEMO === "true";

function cover(title, color) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'>
    <rect width='600' height='400' fill='${color}'/>
    <text x='50%' y='50%' fill='#fff' font-family='Georgia,serif' font-size='34' text-anchor='middle' dominant-baseline='middle'>${title}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// Catalogue d'exemple (la base MySQL du projet n'est pas publiée)
const BOOKS = [
  { id: 1, titre: "Pains du monde", auteur: "Exemple de démo", categorie: "Boulangerie", prix: 34.95, stock: 12, noteMoyenne: 4.6, nbAvis: 18, couleur: "#8C5A3C",
    description: "Levains, focaccias et pains plats : un tour du monde de la boulangerie maison, étape par étape." },
  { id: 2, titre: "Desserts sans gluten", auteur: "Exemple de démo", categorie: "Pâtisserie", prix: 29.5, stock: 8, noteMoyenne: 4.4, nbAvis: 11, couleur: "#B5476B",
    description: "Tartes, gâteaux et biscuits sans gluten, avec des farines faciles à trouver." },
  { id: 3, titre: "Cuisine végétale au quotidien", auteur: "Exemple de démo", categorie: "Végétarien", prix: 32.0, stock: 15, noteMoyenne: 4.7, nbAvis: 25, couleur: "#3E7C4F",
    description: "Cent recettes végétales rapides pour la semaine, des bols aux plats mijotés." },
  { id: 4, titre: "Saveurs du Maghreb", auteur: "Exemple de démo", categorie: "Cuisine du monde", prix: 38.0, stock: 6, noteMoyenne: 4.8, nbAvis: 31, couleur: "#C27C2C",
    description: "Tajines, couscous et pâtisseries au miel : les classiques de la cuisine marocaine, algérienne et tunisienne." },
  { id: 5, titre: "Barbecue et fumoir", auteur: "Exemple de démo", categorie: "Grillades", prix: 36.5, stock: 9, noteMoyenne: 4.3, nbAvis: 9, couleur: "#5A3A2E",
    description: "Maîtriser la cuisson lente, les marinades et le fumage, du poulet aux légumes." },
  { id: 6, titre: "Meal prep en 1 heure", auteur: "Exemple de démo", categorie: "Santé", prix: 24.99, stock: 20, noteMoyenne: 4.5, nbAvis: 22, couleur: "#2F6F8F",
    description: "Préparer cinq jours de repas équilibrés en une seule session de cuisine." },
].map(({ couleur, ...b }) => ({ ...b, imageUrl: cover(b.titre, couleur) }));

const BASE = import.meta.env.BASE_URL; // ex. /livres-gourmands/

function respond(config, status, data) {
  const response = { data, status, statusText: String(status), headers: {}, config, request: {} };
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      if (status >= 400) {
        const err = new Error(data?.message || "Erreur");
        err.response = response;
        reject(err);
      } else resolve(response);
    }, 200)
  );
}

// Adaptateur axios : répond à la place du backend Express
export function demoAdapter(config) {
  const url = (config.url || "").replace(/^https?:\/\/[^/]+/, "").replace(/^\/api/, "");
  if (config.method === "get" && url === "/ouvrages") return respond(config, 200, BOOKS);
  const one = url.match(/^\/ouvrages\/(\d+)$/);
  if (config.method === "get" && one) {
    const book = BOOKS.find((b) => b.id === Number(one[1]));
    return book ? respond(config, 200, book) : respond(config, 404, { message: "Ouvrage introuvable." });
  }
  if (config.method === "post" && url === "/payment/create-checkout-session") {
    return respond(config, 200, { url: `${window.location.origin}${BASE}paiement/success?demo=1` });
  }
  return respond(config, 404, { message: "Route inconnue en mode démo." });
}

// Comptes de démo : remplace les appels fetch vers /api/auth
const USERS_KEY = "lg-demo-users";
function readUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch { return []; }
}
function json(status, body) {
  return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
}

export function installDemoFetch() {
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init = {}) => {
    const url = typeof input === "string" ? input : input.url;
    if (!/\/api\/auth\/(login|register)$/.test(url)) return realFetch(input, init);
    const body = init.body ? JSON.parse(init.body) : {};
    const users = readUsers();
    if (url.endsWith("/register")) {
      if (!body.nom || !body.email || !body.password) return json(400, { message: "Tous les champs sont obligatoires." });
      if (users.some((u) => u.email === body.email)) return json(409, { message: "Email déjà utilisé." });
      const user = { id: users.length + 1, nom: body.nom, email: body.email, password: body.password };
      localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
      return json(201, { message: "Inscription réussie", userId: user.id });
    }
    const user = users.find((u) => u.email === body.email && u.password === body.password);
    if (!user) return json(401, { message: "Email ou mot de passe incorrect." });
    return json(200, { message: "Connexion réussie", token: "demo-token", user: { id: user.id, nom: user.nom, email: user.email } });
  };
}
