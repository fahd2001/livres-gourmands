const { describe, it, beforeEach, mock } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { app, Ouvrage, payment, CATALOGUE } = require("./helpers");

describe("Paiement Stripe", () => {
    let created;

    beforeEach(() => {
        mock.restoreAll();
        mock.method(Ouvrage, "getById", async (id) => CATALOGUE.find((o) => o.id === id));
        created = null;
        // Faux client Stripe : on capture la session demandée au lieu d'appeler Stripe.
        payment.deps.stripe = () => ({
            checkout: { sessions: { create: async (s) => ((created = s), { url: "https://stripe.test/session" }) } },
        });
    });

    it("utilise le prix de la base, jamais celui envoyé par le navigateur", async () => {
        const res = await request(app)
            .post("/api/payment/create-checkout-session")
            .send({ items: [{ id: 1, quantity: 2, prix: "0.01", titre: "Gratuit !" }] });
        assert.equal(res.status, 200);
        assert.equal(res.body.url, "https://stripe.test/session");
        const line = created.line_items[0];
        assert.equal(line.price_data.unit_amount, 3995);
        assert.equal(line.price_data.product_data.name, "Pâtisserie française");
        assert.equal(line.quantity, 2);
    });

    it("refuse un panier vide, un ouvrage inconnu ou une quantité absurde", async () => {
        const post = (items) => request(app).post("/api/payment/create-checkout-session").send({ items });
        assert.equal((await post([])).status, 400);
        assert.equal((await post([{ id: 99, quantity: 1 }])).status, 400);
        assert.equal((await post([{ id: 1, quantity: -3 }])).status, 400);
        assert.equal((await post([{ id: 1, quantity: 1000 }])).status, 400);
        assert.equal(created, null, "aucune session Stripe ne doit être créée");
    });

    it("refuse de vendre plus d'exemplaires que le stock", async () => {
        const res = await request(app).post("/api/payment/create-checkout-session").send({ items: [{ id: 3, quantity: 3 }] });
        assert.equal(res.status, 400);
        assert.match(res.body.message, /Stock insuffisant/);
        assert.equal(created, null);
    });

    it("ne divulgue pas le message d'erreur de Stripe", async () => {
        payment.deps.stripe = () => ({
            checkout: { sessions: { create: async () => { throw new Error("Invalid API Key provided: sk_test_***"); } } },
        });
        mock.method(console, "error", () => {});
        const res = await request(app).post("/api/payment/create-checkout-session").send({ items: [{ id: 2, quantity: 1 }] });
        assert.equal(res.status, 502);
        assert.doesNotMatch(res.body.message, /API Key/);
    });
});
