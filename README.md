# Livres Gourmands — Librairie culinaire en ligne

Application e-commerce full stack : catalogue de livres de cuisine, comptes clients, panier et paiement sécurisé par Stripe.

[![CI](https://github.com/fahd2001/livres-gourmands/actions/workflows/ci.yml/badge.svg)](https://github.com/fahd2001/livres-gourmands/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?logo=stripe&logoColor=white)

> Projet réalisé en binôme (Fahd Mammou, Youssef) — cours de programmation web avancée, automne 2025.

**[▶ Essayer la démo en ligne](https://fahd2001.github.io/livres-gourmands/)** · catalogue d'exemple, comptes et paiement simulés dans le navigateur (sans serveur)

<!-- Ajoute ici une capture d'écran ou un GIF de la démo : ![Démo](docs/demo.gif) -->

## Fonctionnalités

- Catalogue avec recherche (sans tenir compte des accents), filtre par catégorie et tri ; les filtres restent dans l'adresse
- Fiche produit : quantité, disponibilité en stock, livres de la même catégorie, fil d'Ariane
- Panier conservé entre les visites, quantités bornées par le stock, total calculé au cent près
- Inscription et connexion (bcrypt, JWT), avec validation dans le formulaire ; le panier est gardé à la connexion
- Paiement réservé aux clients connectés, par Stripe Checkout (CAD) ; le panier est vidé après le paiement
- Notifications discrètes au lieu de fenêtres `alert()`, navigation au clavier, version mobile

## Architecture

```
Frontend (React 19 + Vite)          Backend (Express)              Services
┌──────────────────────────┐  HTTP  ┌───────────────────────┐
│ pages / components       │ ─────▶ │ routes → controllers  │ ─────▶ MySQL
│ AuthContext, CartContext │        │        → models       │
└──────────────────────────┘        │ payment.controller    │ ─────▶ Stripe API
            ▲                       └───────────────────────┘
            └──────── redirection Stripe Checkout (succès / annulation)
```

| Endpoint | Méthode | Rôle |
| --- | --- | --- |
| `/api/ouvrages` | GET | Liste du catalogue |
| `/api/auth/register` | POST | Création de compte |
| `/api/auth/login` | POST | Connexion, renvoie un JWT |
| `/api/payment/create-checkout-session` | POST | Crée la session Stripe Checkout |

## Lancer le projet

Prérequis : Node.js 20+, MySQL, un compte Stripe en mode test.

```bash
# Backend
cd Backend
cp .env.example .env      # puis remplir les valeurs
npm install
npm start                 # http://localhost:3000

# Frontend
cd Frontend/frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

Carte de test Stripe : `4242 4242 4242 4242`, date future, CVC quelconque.

## Sécurité et tests

Après le cours, j'ai repris le projet pour le rendre plus robuste :

- **Prix calculés par le serveur.** La première version envoyait le prix de chaque livre depuis le navigateur : en
  modifiant la requête, on pouvait payer un livre 0,01 $. Le navigateur n'envoie plus que l'identifiant et la
  quantité ; le serveur relit le titre et le prix dans la base avant de créer la session Stripe.
- **Validation des entrées** : quantités entre 1 et 20, identifiants numériques, email et mot de passe (8 caractères
  minimum) à l'inscription.
- **Aucune fuite d'information** : même message pour un email inconnu et un mauvais mot de passe ; les erreurs de la
  base ou de Stripe restent dans les journaux du serveur.
- **Séparation `app.js` / `server.js`** : l'application est testable sans ouvrir de port ni se connecter à MySQL.
- **Stock respecté partout** : l'interface empêche d'ajouter plus d'exemplaires que le stock, et le serveur refuse
  aussi une commande qui le dépasse.
- **21 tests automatisés** : 12 pour l'API (`node:test` et Supertest, avec un faux client Stripe qui vérifie que le
  prix vient bien de la base) et 9 pour les règles du panier et de la recherche (Vitest).
- **Intégration continue** (GitHub Actions) : tests de l'API, lint, tests et build du frontend à chaque `push`.
- **Refonte de l'interface** : un seul client API, notifications au lieu d'`alert()`, prix au format canadien,
  suppression d'une fausse réduction affichée sur les fiches, de composants inutilisés et d'un script PayPal chargé
  sans raison.

```bash
cd Backend && npm test
cd Frontend/frontend && npm test
```

Ces améliorations ont été faites avec l'assistance de l'IA (Claude, d'Anthropic).

## Pistes d'amélioration

- Webhook Stripe pour confirmer les commandes côté serveur
- Recherche et recommandations dans le catalogue

## Démo en ligne

La démo GitHub Pages active `src/demo/demoMode.js` : un adaptateur axios sert un catalogue d'exemple, les comptes sont gardés dans le `localStorage`, et le paiement Stripe (qui exige le backend) renvoie directement vers la page de succès. Pour la reconstruire :

```bash
cd Frontend/frontend
VITE_DEMO=true VITE_BASE=/livres-gourmands/ npm run build && cp dist/index.html dist/404.html
```
