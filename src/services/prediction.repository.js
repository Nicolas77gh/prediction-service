const Prediction = require("../models/prediction.model");

// Guardar una predicción en MongoDB
async function savePrediction(data) {
    const prediction = new Prediction(data);

    return await prediction.save();
}

module.exports = {
    savePrediction
};