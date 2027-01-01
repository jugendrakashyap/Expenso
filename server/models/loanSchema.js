const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema({
  userEmail: { type: String, required: true, index: true },
  name: { type: String, required: true, trim: true },
  lender: { type: String, default: "", trim: true },
  category: {
    type: String,
    enum: ["Education", "Vehicle", "Personal", "Home", "Other"],
    default: "Other",
  },
  principal: { type: Number, required: true, min: 0 },
  interestRate: { type: Number, default: 0, min: 0 }, // annual %
  tenureMonths: { type: Number, default: 12, min: 1 },
  emiAmount: { type: Number, default: 0, min: 0 },
  startDate: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ["Active", "Closed"],
    default: "Active",
  },
  notes: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("loan", loanSchema);
