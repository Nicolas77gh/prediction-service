const express = require("express");

const predictionRoutes = require("./routes/prediction.routes");

const app = express();

// Middleware para interpretar peticiones JSON
app.use(express.json());

module.exports = app;

// Registrar las rutas del predictor
app.use("/", predictionRoutes);