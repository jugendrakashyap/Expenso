const mongoose = require("mongoose")

const addEntrySchema = new mongoose.Schema({
    amount: { type: Number },
    date: { type: Date },
    incomeSource: { type: String },
    remark: { type: String },
    expenses: { type: Array },
    expensesType: { type: Array }
})

const addEntryModel = new mongoose.model("entry", addEntrySchema);

module.exports = addEntryModel;