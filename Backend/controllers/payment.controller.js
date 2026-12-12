const Stripe = require("stripe");
const Ouvrage = require("../models/ouvrage.model");

// Point d'injection pour les tests : on remplace la création du client Stripe par un faux.
exports.deps = { stripe: (key) => Stripe(key) };

const MAX_QUANTITY = 20;

/**
 * Transforme le panier reçu en lignes Stripe.
 * Le navigateur n'envoie que { id, quantity } : le titre et surtout le PRIX sont relus dans la base.
 * Sinon, n'importe qui pourrait modifier la requête et payer un livre 0,01 $.
 */
async function buildLineItems(items) {
    const lines = [];
    for (const item of items) {
        const id = Number(item && item.id);
        const quantity = Number(item && (item.quantity ?? 1));
        if (!Number.isInteger(id) || id < 1) {
            return { error: "Article invalide dans le panier." };
        }
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
            return { error: `Quantité invalide (entre 1 et ${MAX_QUANTITY}).` };
        }
        const ouvrage = await Ouvrage.getById(id);
        if (!ouvrage) {
            return { error: `L'ouvrage ${id} n'existe pas ou n'est plus disponible.` };
        }
        // Si la base connaît le stock, on ne vend pas plus d'exemplaires qu'il n'y en a.
        if (ouvrage.stock != null && quantity > Number(ouvrage.stock)) {
            return { error: `Stock insuffisant pour « ${ouvrage.titre} » (${ouvrage.stock} disponible(s)).` };
        }
        lines.push({
            price_data: {
                currency: "cad",
                product_data: { name: ouvrage.titre },
                unit_amount: Math.round(Number(ouvrage.prix) * 100), // en cents
            },
            quantity,
        });
    }
    return { lines };
}
exports.buildLineItems = buildLineItems;

exports.createCheckoutSession = async (req, res) => {
    const { items } = req.body || {};

    if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.includes("remplacer")) {
        console.error("STRIPE_SECRET_KEY manquante dans .env");
        return res.status(500).json({ message: "Paiement non configuré sur le serveur." });
    }
    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: "Panier vide ou articles invalides." });
    }

    try {
        const { lines, error } = await buildLineItems(items);
        if (error) {
            return res.status(400).json({ message: error });
        }

        const stripe = exports.deps.stripe(process.env.STRIPE_SECRET_KEY);
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            mode: "payment",
            line_items: lines,
            success_url: `${process.env.CLIENT_URL}/paiement/success`,
            cancel_url: `${process.env.CLIENT_URL}/paiement/cancel`,
        });

        res.json({ url: session.url });
    } catch (error) {
        // Le détail reste dans les journaux du serveur, pas dans la réponse.
        console.error("Erreur création session Stripe:", error);
        res.status(502).json({ message: "Le service de paiement est indisponible. Réessayez plus tard." });
    }
};
