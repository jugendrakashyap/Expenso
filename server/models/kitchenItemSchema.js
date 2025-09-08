const mongoose = require("mongoose");

const kitchenItemSchema = new mongoose.Schema({
    itemName: { type: String },
    availability: { type: Boolean }
})

const kitchenItemModel = new mongoose.model("kitchenItem", kitchenItemSchema);

module.exports = kitchenItemModel;