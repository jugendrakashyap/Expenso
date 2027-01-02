const mongoose = require("mongoose");

const installmentSchema = new mongoose.Schema({
    userEmail: { type: String, index: true },
    loanId: { type: mongoose.Schema.Types.ObjectId, ref: "loan", index: true },
    installmentNo: { type: Number },
    dueDate: { type: Date },
    EMI: { type: Number },
    principle: { type: Number },
    interest: { type: Number },
    balance: { type: Number },
    status: {
        type: String,
        enum: ["Pending", "Paid", "Overdue"],
        default: "Pending",
    },
    paidDate: { type: Date },
    alertedStages: { type: [String], default: [] },
    remark: { type: String }
}, { timestamps: true });

const installment = mongoose.model("installment", installmentSchema);

module.exports = installment;