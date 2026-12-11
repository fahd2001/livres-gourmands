# Livres Gourmands — Librairie culinaire en ligne

Application e-commerce full stack : catalogue de livres de cuisine, comptes clients, panier et paiement sécurisé par Stripe.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?logo=stripe&logoColor=white)

> Projet réalisé en binôme (Fahd Mammou, Youssef) — cours de programmation web avancée, automne 2025.

<!-- Ajoute ici une capture d'écran ou un GIF de la démo : ![Démo](docs/demo.gif) -->

## Fonctionnalités

- Catalogue d'ouvrages avec carrousel et fiche produit
- Inscription et connexion (mots de passe hachés avec bcrypt, sessions JWT)
- Panier global (React Context) conservé entre les visites
- Paiement Stripe Checkout (CAD) avec pages de succès et d'annulation
- Interface conçue dans Figma / Adobe XD avant le développement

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

Prérequis : Node.js 18+, MySQL, un compte Stripe en mode test.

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

## Pistes d'amélioration

- Recherche sémantique et recommandations par IA (v2 en cours)
- Webhook Stripe pour confirmer les commandes côté serveur
- Tests automatisés et déploiement continu
