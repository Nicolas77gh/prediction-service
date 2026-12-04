const mongoose = require("mongoose");

// Esquema para almacenar las predicciones
const predictionSchema = new mongoose.Schema({
    // Identificador del dato original
    dataId: {
        type: String,
        required: true
    },

    // Características utilizadas por el modelo
    features: {
        type: [Number],
        required: true
    },

    // Resultado de la predicción
    prediction: {
        type: Number,
        required: true
    },

    // Metadatos
    featureCount: {
        type: Number,
        required: true
    },

    source: {
        type: String,
        required: true
    },

    // Identificador para relacionar peticiones entre microservicios
    correlationId: {
        type: String,
        required: false
    },

    // Tiempo de ejecución de la predicción
    latencyMs: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

// Exportar el modelo de MongoDB
module.exports = mongoose.model("Prediction", predictionSchema);