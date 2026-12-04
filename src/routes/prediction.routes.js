const express = require("express");
const controller = require("../controllers/prediction.controller");

const router = express.Router();

// Comprobar el estado del microservicio
router.get("/health", controller.getHealth);

// Comprobar si el modelo ONNX está preparado
router.get("/ready", controller.getReady);

// Consultar las características del modelo
router.get("/features", controller.getFeatures);

// Solicitar una predicción
router.post("/predictions", controller.predict);

module.exports = router;