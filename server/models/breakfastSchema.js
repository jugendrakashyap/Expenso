const mongoose = require("mongoose");

const breakfastSchema = new mongoose.Schema({
    breakfastName: { type: String },
    ingredients: { type: Array },
    imgUrl: { type: String }
})

const breakfastModel = new mongoose.model("breakfast", breakfastSchema);

module.exports = breakfastModel;