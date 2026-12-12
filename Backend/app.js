const express = require("express");
const cors = require("cors");

const ouvragesRoutes = require("./routes/ouvrages.routes");
const authRoutes = require("./routes/auth.routes");
const paymentRoutes = require("./routes/payment.routes");

// L'application est construite ici, sans démarrer le serveur :
// les tests l'importent directement, sans ouvrir de port.
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
    res.send("API livresgourmands.net opérationnelle");
});

app.use("/api/ouvrages", ouvragesRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/payment", paymentRoutes);

app.use((req, res) => res.status(404).json({ message: "Route introuvable." }));

module.exports = app;
