const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema({
    foodName: { type: String },
    ingredients: { type: Array },
    imgUrl: { type: String }
})

const foodModel = new mongoose.model("food", foodSchema);

module.exports = foodModel;