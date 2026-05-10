const mongoose = require("mongoose")

const expenseSchema = new mongoose.Schema({
    amount: { type: Number },
    date: { type: Date },
    type: { type: String },
    category: { type: String }
}, { _id: false })

const entrySchema = new mongoose.Schema({
    amount: { type: Number },
    date: { type: Date },
    incomeSource: { type: String },
    userEmail: { type: String },
    expenses: [expenseSchema]
}, { timestamps: true })

const entryModel = mongoose.model("entry", entrySchema);

module.exports = entryModel;
