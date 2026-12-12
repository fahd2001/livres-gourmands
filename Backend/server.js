require("dotenv").config();
const app = require("./app");

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET manquant dans .env : voir .env.example.");
    process.exit(1);
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("API en marche sur le port " + PORT);
});
