const mongoose = require("mongoose")

const entrySchema = new mongoose.Schema({
    amount: { type: Number },
    date: { type: Date },
    incomeSource: { type: String },
    expenses: { type: Array },
    expenseDates: { type: Array },
    expenseTypes: { type: Array },
    expenseCategories: { type: Array }
})

const entryModel = new mongoose.model("entry", entrySchema);

module.exports = entryModel;