const mongoose = require("mongoose")

const addEntrySchema = new mongoose.Schema({
    amount: { type: Number },
    date: { type: Date },
    incomeSource: { type: String },
    expenses: { type: Array },
    expenseDates: { type: Array },
    expenseTypes: { type: Array },
    expenseCategories: { type: Array }
})

const addEntryModel = new mongoose.model("entry", addEntrySchema);

module.exports = addEntryModel;