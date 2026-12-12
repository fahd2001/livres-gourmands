// Mode démo (VITE_DEMO=true) : l'application tourne sans serveur, sur GitHub Pages.
// Un adaptateur axios répond à la place de l'API Express, en appliquant les MÊMES règles
// que le serveur (validation de l'inscription, prix relus dans le catalogue, quantités limitées).

export const IS_DEMO = import.meta.env.VITE_DEMO === "true";

function cover(title, color) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='800'>
    <rect width='600' height='800' fill='${color}'/>
    <rect y='560' width='600' height='240' fill='rgba(0,0,0,.18)'/>
    <foreignObject x='60' y='200' width='480' height='320'>
      <div xmlns='http://www.w3.org/1999/xhtml' style='height:320px;display:flex;align-items:center;justify-content:center;font:700 56px Georgia,serif;color:#fff;text-align:center;line-height:1.12'>${title}</div>
    </foreignObject>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// Catalogue d'exemple (la base MySQL du projet n'est pas publiée)
const BOOKS = [
  { id: 1, titre: "Pains du monde", auteur: "Élise Martin", categorie: "Boulangerie", prix: 34.95, stock: 12, noteMoyenne: 4.6, nbAvis: 18, couleur: "#8C5A3C",
    description: "Levains, focaccias et pains plats : un tour du monde de la boulangerie maison, étape par étape, avec les temps de pousse et les erreurs à éviter." },
  { id: 2, titre: "Desserts sans gluten", auteur: "Camille Roy", categorie: "Pâtisserie", prix: 29.5, stock: 8, noteMoyenne: 4.4, nbAvis: 11, couleur: "#B5476B",
    description: "Tartes, gâteaux et biscuits sans gluten, avec des farines faciles à trouver et des textures qui n'ont rien à envier aux versions classiques." },
  { id: 3, titre: "Cuisine végétale au quotidien", auteur: "Noah Tremblay", categorie: "Végétarien", prix: 32.0, stock: 15, noteMoyenne: 4.7, nbAvis: 25, couleur: "#3E7C4F",
    description: "Cent recettes végétales rapides pour la semaine, des bols aux plats mijotés, avec des menus et des listes d'épicerie." },
  { id: 4, titre: "Saveurs du Maghreb", auteur: "Yasmine Benali", categorie: "Cuisine du monde", prix: 38.0, stock: 6, noteMoyenne: 4.8, nbAvis: 31, couleur: "#C27C2C",
    description: "Tajines, couscous et pâtisseries au miel : les classiques de la cuisine marocaine, algérienne et tunisienne, expliqués en famille." },
  { id: 5, titre: "Barbecue et fumoir", auteur: "Marc-André Gagnon", categorie: "Grillades", prix: 36.5, stock: 9, noteMoyenne: 4.3, nbAvis: 9, couleur: "#5A3A2E",
    description: "Maîtriser la cuisson lente, les marinades et le fumage, du poulet aux légumes, avec un guide des températures." },
  { id: 6, titre: "Meal prep en 1 heure", auteur: "Julie Côté", categorie: "Santé", prix: 24.99, stock: 20, noteMoyenne: 4.5, nbAvis: 22, couleur: "#2F6F8F",
    description: "Préparer cinq jours de repas équilibrés en une seule session de cuisine, sans manger la même chose tous les jours." },
  { id: 7, titre: "L'art du croissant", auteur: "Élise Martin", categorie: "Pâtisserie", prix: 42.0, stock: 3, noteMoyenne: 4.9, nbAvis: 40, couleur: "#A8742A",
    description: "Le feuilletage expliqué pas à pas : croissants, pains au chocolat et chaussons, avec un calendrier sur deux jours." },
  { id: 8, titre: "Cuisine de rue d'Asie", auteur: "Linh Nguyen", categorie: "Cuisine du monde", prix: 31.0, stock: 0, noteMoyenne: 4.6, nbAvis: 17, couleur: "#9E2B25",
    description: "Bao, pho, satay et nouilles sautées : les recettes des marchés de nuit, adaptées à une cuisine de maison." },
  { id: 9, titre: "Soupes de saison", auteur: "Noah Tremblay", categorie: "Végétarien", prix: 22.0, stock: 11, noteMoyenne: 4.2, nbAvis: 8, couleur: "#6B7F3A",
    description: "Une soupe pour chaque semaine de l'année, des veloutés d'automne aux soupes froides de l'été." },
].map(({ couleur, ...b }) => ({ ...b, imageUrl: cover(b.titre, couleur) }));

const BASE = import.meta.env.BASE_URL; // ex. /livres-gourmands/
const USERS_KEY = "lg-demo-users";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_QUANTITY = 20;

function readUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch { return []; }
}

/** Empreinte SHA-256 : même en démo, on ne garde pas de mot de passe en clair dans le navigateur. */
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function respond(config, status, data) {
  const response = { data, status, statusText: String(status), headers: {}, config, request: {} };
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      if (status >= 400) {
        const err = new Error(data?.message || "Erreur");
        err.response = response;
        reject(err);
      } else resolve(response);
    }, 250)
  );
}

const body = (config) => {
  try { return typeof config.data === "string" ? JSON.parse(config.data) : config.data || {}; } catch { return {}; }
};

// Adaptateur axios : répond à la place du backend Express, route par route.
export async function demoAdapter(config) {
  const url = (config.url || "").replace(/^https?:\/\/[^/]+/, "").replace(/^\/api/, "");
  const method = (config.method || "get").toLowerCase();

  if (method === "get" && url === "/ouvrages") return respond(config, 200, BOOKS);

  const one = url.match(/^\/ouvrages\/([^/]+)$/);
  if (method === "get" && one) {
    const id = Number(one[1]);
    if (!Number.isInteger(id) || id < 1) return respond(config, 400, { error: "Identifiant invalide" });
    const book = BOOKS.find((b) => b.id === id);
    return book ? respond(config, 200, book) : respond(config, 404, { error: "Ouvrage introuvable" });
  }

  if (method === "post" && url === "/auth/register") {
    const { nom, email, password } = body(config);
    if (!nom || !email || !password) return respond(config, 400, { message: "Tous les champs sont obligatoires." });
    if (!EMAIL_RE.test(email)) return respond(config, 400, { message: "Adresse email invalide." });
    if (String(password).length < 8) return respond(config, 400, { message: "Le mot de passe doit contenir au moins 8 caractères." });
    const users = readUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return respond(config, 409, { message: "Email déjà utilisé." });
    const user = { id: users.length + 1, nom, email, hash: await sha256(password) };
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
    return respond(config, 201, { message: "Inscription réussie", userId: user.id });
  }

  if (method === "post" && url === "/auth/login") {
    const { email, password } = body(config);
    if (!email || !password) return respond(config, 400, { message: "Email et mot de passe requis." });
    const hash = await sha256(password);
    const user = readUsers().find((u) => u.email.toLowerCase() === String(email).toLowerCase() && u.hash === hash);
    if (!user) return respond(config, 401, { message: "Email ou mot de passe incorrect." });
    return respond(config, 200, { message: "Connexion réussie", token: `demo-${user.id}`, user: { id: user.id, nom: user.nom, email: user.email } });
  }

  if (method === "post" && url === "/payment/create-checkout-session") {
    // Mêmes vérifications que le serveur : id et quantité seulement, prix relus dans le catalogue.
    const { items } = body(config);
    if (!Array.isArray(items) || items.length === 0) return respond(config, 400, { message: "Panier vide ou articles invalides." });
    for (const it of items) {
      const book = BOOKS.find((b) => b.id === Number(it?.id));
      const q = Number(it?.quantity);
      if (!book) return respond(config, 400, { message: "Article invalide dans le panier." });
      if (!Number.isInteger(q) || q < 1 || q > Math.min(MAX_QUANTITY, book.stock)) {
        return respond(config, 400, { message: `Quantité indisponible pour « ${book.titre} ».` });
      }
    }
    return respond(config, 200, { url: `${window.location.origin}${BASE}paiement/success?demo=1` });
  }

  return respond(config, 404, { message: "Route inconnue en mode démo." });
}
