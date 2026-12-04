
const predictionService = require("../services/prediction.service");

// Servicio para almacenar las predicciones en MongoDB
const predictionRepository = require("../services/prediction.repository");

// Comprobar el estado del microservicio
function getHealth(req, res) {
    res.status(200).json({
        status: "ok",
        service: "prediction-service"
    });
}

// Comprobar si el modelo ONNX está preparado
function getReady(req, res) {
    const ready = predictionService.isModelReady();

    if (ready) {
        return res.status(200).json({
            ready: true,
            modelVersion: "v1.0"
        });
    }

    return res.status(503).json({
        ready: false,
        modelVersion: "v1.0",
        message: "Model is not ready"
    });
}

// Consultar las características del modelo
function getFeatures(req, res) {
    res.json({
        features: predictionService.getFeatures()
    });
}

// Procesar una petición de predicción
async function predict(req, res) {
    try {
        const { features, meta } = req.body || {};

        // Validar los metadatos necesarios
        if (
            !meta ||
            typeof meta.dataId !== "string" ||
            !meta.dataId.trim() ||
            typeof meta.source !== "string" ||
            !meta.source.trim()
        ) {
            return res.status(400).json({
                error: "Se requieren meta.dataId y meta.source"
            });
        }

        // Comprobar si el modelo ONNX está preparado
        if (!predictionService.isModelReady()) {
            return res.status(503).json({
                error: "Model is not ready"
            });
        }

        // Realizar la predicción con el modelo ONNX
        const inicio = performance.now();

        const prediccion = await predictionService.predict(features);

        const latencyMs = Math.round(performance.now() - inicio);

        // Guardar la predicción en MongoDB
        const documento = await predictionRepository.savePrediction({
            dataId: meta.dataId,
            features: features,
            prediction: prediccion,
            featureCount: features.length,
            source: meta.source,
            correlationId: meta.correlationId,
            latencyMs: latencyMs
        });

        // Devolver la respuesta según el contrato
        res.status(201).json({
            predictionId: documento._id.toString(),
            prediction: prediccion,
            timestamp: documento.createdAt.toISOString(),
            latencyMs: latencyMs
        });

    } catch (error) {
        console.error(error);

        res.status(error.status || 500).json({
            error: error.status === 400
                ? error.message
                : "Error al procesar la predicción"
        });
    }
}

module.exports = {
    getHealth,
    getReady,
    getFeatures,
    predict
};
