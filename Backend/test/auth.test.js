const { describe, it, beforeEach, mock } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { app, authModel } = require("./helpers");

describe("Authentification", () => {
    beforeEach(() => mock.restoreAll());

    it("refuse une inscription incomplète ou un mot de passe trop court", async () => {
        await request(app).post("/api/auth/register").send({ email: "a@b.ca" }).expect(400);
        const res = await request(app).post("/api/auth/register").send({ nom: "A", email: "a@b.ca", password: "court" });
        assert.equal(res.status, 400);
        assert.match(res.body.message, /8 caractères/);
    });

    it("refuse un email déjà utilisé (409)", async () => {
        mock.method(authModel, "findUserByEmail", async () => ({ id: 1 }));
        await request(app).post("/api/auth/register").send({ nom: "A", email: "a@b.ca", password: "motdepasse" }).expect(409);
    });

    it("hache le mot de passe avant de l'enregistrer", async () => {
        mock.method(authModel, "findUserByEmail", async () => undefined);
        const register = mock.method(authModel, "registerUser", async () => 42);
        const res = await request(app).post("/api/auth/register").send({ nom: "Fahd", email: "f@b.ca", password: "motdepasse" });
        assert.equal(res.status, 201);
        const stored = register.mock.calls[0].arguments[2];
        assert.notEqual(stored, "motdepasse");
        assert.ok(await bcrypt.compare("motdepasse", stored));
    });

    it("même message pour un email inconnu et un mauvais mot de passe", async () => {
        const hash = await bcrypt.hash("bonmotdepasse", 4);
        mock.method(authModel, "findUserByEmail", async (email) =>
            email === "connu@b.ca" ? { id: 7, nom: "C", email, password: hash } : undefined);
        const inconnu = await request(app).post("/api/auth/login").send({ email: "x@b.ca", password: "bonmotdepasse" });
        const mauvais = await request(app).post("/api/auth/login").send({ email: "connu@b.ca", password: "faux" });
        assert.equal(inconnu.status, 401);
        assert.equal(mauvais.status, 401);
        assert.equal(inconnu.body.message, mauvais.body.message);
    });

    it("renvoie un jeton JWT valide et ne renvoie jamais le mot de passe", async () => {
        const hash = await bcrypt.hash("bonmotdepasse", 4);
        mock.method(authModel, "findUserByEmail", async (email) => ({ id: 7, nom: "C", email, password: hash }));
        const res = await request(app).post("/api/auth/login").send({ email: "c@b.ca", password: "bonmotdepasse" });
        assert.equal(res.status, 200);
        assert.equal(jwt.verify(res.body.token, process.env.JWT_SECRET).id, 7);
        assert.equal(res.body.user.password, undefined);
    });
});
