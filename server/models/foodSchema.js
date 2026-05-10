const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema({
    userEmail: { type: String, index: true },
    category: {type: String},
    foodName: { type: String },
    ingredients: { type: Array },
    imgUrl: { type: String },
    recipe: { 
        video: { type: String},
        steps: { type: Array}
     }
})

const foodModel = new mongoose.model("food", foodSchema);

module.exports = foodModel;