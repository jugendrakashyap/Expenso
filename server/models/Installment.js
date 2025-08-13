const mongoose = require("mongoose");

const installmentSchema = new mongoose.Schema({
    installmentNo: {type: Number},
    dueDate: {type: Date},
    EMI: {type: Number},
    principle: {type: Number},
    interest: {type: Number},
    balance: {type: Number},
    remark: {type: String}
});

const installment = new mongoose.model("installment", installmentSchema);

module.exports = installment;