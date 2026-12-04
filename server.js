require("dotenv").config();

const mongoose = require("mongoose");

const app = require("./src/app");

const predictionService = require(
    "./src/services/prediction.service"
);

const PORT = process.env.PORT || 3002;

async function iniciar() {

    // Conectar con la base de datos MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Conexión a MongoDB establecida correctamente");

    // Inicializar el modelo antes de aceptar peticiones
    await predictionService.initModel();

    // Arrancar el servidor HTTP
    app.listen(PORT, () => {
        console.log(`Servidor en http://localhost:${PORT}`);
    });

}

iniciar().catch(error => {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
});