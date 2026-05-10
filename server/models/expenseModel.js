const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'group', required: true },
    description: { type: String, required: true },
    amount: { type: Number, required: true },
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true }, // The user who paid the bill
    date: { type: Date, default: Date.now },
    
    // How the expense is split among the group members
    splits: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
        amount: { type: Number, required: true } // The exact amount this user owes for this bill
    }]
}, { timestamps: true });

const Expense = mongoose.model('expense', expenseSchema);
module.exports = { Expense };
