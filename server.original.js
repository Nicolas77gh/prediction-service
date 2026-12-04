const express = require("express");

// Crear la aplicación Express
const app = express();

// Puerto donde escuchará nuestro microservicio
const PORT = 3002;

// Permitir recibir datos en formato JSON
app.use(express.json());

const ort = require("onnxruntime-node");
const fs = require("fs");
const path = require("path");

// Ruta del archivo de normalización
const normPath = path.join(__dirname, "modelo", "normalizacion.json");

// Leer los parámetros de normalización
const normalizacion = JSON.parse(fs.readFileSync(normPath, "utf8"));

// Endpoint para consultar las características del modelo
app.get("/features", (req, res) => {
    res.json({
        features: normalizacion.features
    });
});

// Ruta del modelo neuronal
const modelPath = path.join(__dirname, "modelo", "modelo.onnx");

// Sesión de ONNX Runtime
let session;

// Cargar el modelo neuronal
async function cargarModelo() {
    session = await ort.InferenceSession.create(modelPath);
    console.log("Modelo ONNX cargado correctamente");
}

// Endpoint para realizar predicciones de consumo eléctrico
app.post("/predictions", async (req, res) => {
    try {
        // Obtener las características enviadas por el cliente
        const { features } = req.body || {};

        // Comprobar que recibimos 7 valores numéricos
        if (
            !Array.isArray(features) ||
            features.length !== normalizacion.mean.length ||
            !features.every(valor =>
                typeof valor === "number" && Number.isFinite(valor)
            )
        ) {
            return res.status(400).json({
                error: "Se esperan 7 valores numéricos válidos"
            });
        }

        // Normalizar las características
        const datosNormalizados = features.map((valor, i) =>
            (valor - normalizacion.mean[i]) / normalizacion.scale[i]
        );

        // Crear el tensor de entrada del modelo ONNX
        const tensor = new ort.Tensor(
            "float32",
            Float32Array.from(datosNormalizados),
            [1, datosNormalizados.length]
        );

        // Ejecutar el modelo neuronal
        const resultado = await session.run({
            [session.inputNames[0]]: tensor
        });

        // Obtener la predicción
        const prediccion = resultado[session.outputNames[0]].data[0];

        // Devolver el resultado al cliente
        res.status(200).json({
            prediction: prediccion
        });

    } catch (error) {
        console.error("Error al realizar la predicción:", error);

        res.status(500).json({
            error: "Error al ejecutar la predicción"
        });
    }
});

// Cargar el modelo antes de arrancar el servidor
async function iniciarServidor() {
    await cargarModelo();

    app.listen(PORT, () => {
        console.log(`Servidor funcionando en http://localhost:${PORT}`);
    });
}

iniciarServidor().catch(error => {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
});