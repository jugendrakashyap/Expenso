const mongoose = require("mongoose");

const kitchenItemSchema = new mongoose.Schema({
    userEmail: { type: String, index: true },
    itemName: { type: String },
    availability: { type: Boolean }
})

const kitchenItemModel = new mongoose.model("kitchenItem", kitchenItemSchema);

module.exports = kitchenItemModel;