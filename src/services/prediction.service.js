const ort = require("onnxruntime-node");
const path = require("path");
const fs = require("fs");

// Rutas de los archivos del modelo
const modelPath = path.join(
    __dirname, "../../modelo/modelo.onnx"
);

const normPath = path.join(
    __dirname, "../../modelo/normalizacion.json"
);

// Cargar los parámetros de normalización
const norm = JSON.parse(
    fs.readFileSync(normPath, "utf8")
);

// Sesión del modelo ONNX
let session;

// Inicializar el modelo
async function initModel() {
    session = await ort.InferenceSession.create(modelPath);
    console.log("Modelo ONNX cargado correctamente");
}

// Comprobar si el modelo ONNX está preparado
function isModelReady() {
    return session !== undefined;
}

// Obtener los nombres de las características
function getFeatures() {
    return norm.features;
}

// Realizar una predicción
async function predict(features) {

    // Validar los datos de entrada
    if (
        !Array.isArray(features) ||
        features.length !== norm.mean.length ||
        !features.every(v =>
            typeof v === "number" && Number.isFinite(v)
        )
    ) {
        const error = new Error(
            `Se esperan ${norm.mean.length} valores numéricos`
        );

        error.status = 400;
        throw error;
    }

    // Normalizar las características
    const datos = features.map((valor, i) =>
        (valor - norm.mean[i]) / norm.scale[i]
    );

    // Construir el tensor de entrada
    const tensor = new ort.Tensor(
        "float32",
        Float32Array.from(datos),
        [1, datos.length]
    );

    // Ejecutar el modelo ONNX
    const resultado = await session.run({
        [session.inputNames[0]]: tensor
    });

    // Devolver la predicción
    return resultado[session.outputNames[0]].data[0];
}

module.exports = {
    initModel,
    isModelReady,
    getFeatures,
    predict
};