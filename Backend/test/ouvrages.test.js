const { describe, it, beforeEach, mock } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { app, Ouvrage, CATALOGUE } = require("./helpers");

describe("Catalogue", () => {
    beforeEach(() => {
        mock.restoreAll();
        mock.method(Ouvrage, "getAll", async () => CATALOGUE);
        mock.method(Ouvrage, "getById", async (id) => CATALOGUE.find((o) => o.id === id));
    });

    it("liste les ouvrages", async () => {
        const res = await request(app).get("/api/ouvrages").expect(200);
        assert.equal(res.body.length, CATALOGUE.length);
    });

    it("renvoie 404 pour un ouvrage inexistant et 400 pour un identifiant invalide", async () => {
        await request(app).get("/api/ouvrages/99").expect(404);
        await request(app).get("/api/ouvrages/abc").expect(400);
    });

    it("renvoie 500 sans détail interne si la base tombe", async () => {
        mock.method(Ouvrage, "getAll", async () => { throw new Error("ECONNREFUSED 127.0.0.1:3306"); });
        mock.method(console, "error", () => {});
        const res = await request(app).get("/api/ouvrages").expect(500);
        assert.doesNotMatch(JSON.stringify(res.body), /ECONNREFUSED/);
    });
});
