// Variables d'environnement de test : aucune vraie base ni vraie clé Stripe n'est utilisée.
process.env.JWT_SECRET = "secret-de-test";
process.env.STRIPE_SECRET_KEY = "sk_test_factice";
process.env.CLIENT_URL = "http://localhost:5173";

const app = require("../app");
const authModel = require("../models/auth.model");
const Ouvrage = require("../models/ouvrage.model");
const payment = require("../controllers/payment.controller");

const CATALOGUE = [
    { id: 1, titre: "Pâtisserie française", prix: "39.95" },
    { id: 2, titre: "Cuisine du Maroc", prix: "29.50" },
    { id: 3, titre: "L'art du croissant", prix: "42.00", stock: 2 },
];

module.exports = { app, authModel, Ouvrage, payment, CATALOGUE };
