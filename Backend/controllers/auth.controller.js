const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
// On garde une référence au module (et non aux fonctions) : les tests peuvent ainsi les remplacer.
const authModel = require("../models/auth.model");

// Même message pour "email inconnu" et "mot de passe faux" :
// on ne révèle pas quels emails possèdent un compte.
const INVALID_CREDENTIALS = "Email ou mot de passe incorrect.";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.register = async (req, res) => {
    const { nom, email, password } = req.body || {};

    if (!nom || !email || !password) {
        return res.status(400).json({ message: "Tous les champs sont obligatoires." });
    }
    if (!EMAIL_RE.test(email)) {
        return res.status(400).json({ message: "Adresse email invalide." });
    }
    if (String(password).length < 8) {
        return res.status(400).json({ message: "Le mot de passe doit contenir au moins 8 caractères." });
    }

    try {
        const existing = await authModel.findUserByEmail(email);
        if (existing) {
            return res.status(409).json({ message: "Email déjà utilisé." });
        }

        const hashed = await bcrypt.hash(password, 10);
        const userId = await authModel.registerUser(nom, email, hashed);

        return res.status(201).json({ message: "Inscription réussie", userId });
    } catch (err) {
        console.error("Erreur inscription :", err.message);
        return res.status(500).json({ message: "Erreur serveur" });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).json({ message: "Email et mot de passe requis." });
    }

    try {
        const user = await authModel.findUserByEmail(email);
        if (!user) {
            return res.status(401).json({ message: INVALID_CREDENTIALS });
        }

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            return res.status(401).json({ message: INVALID_CREDENTIALS });
        }

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || "7d",
        });

        // Le frontend (LoginPage.jsx) attend data.user et data.token
        return res.json({
            message: "Connexion réussie",
            token,
            user: { id: user.id, nom: user.nom, email: user.email },
        });
    } catch (err) {
        console.error("Erreur connexion :", err.message);
        return res.status(500).json({ message: "Erreur serveur" });
    }
};
