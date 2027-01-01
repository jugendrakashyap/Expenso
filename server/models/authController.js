const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: { type: String },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    password: { type: String },
    googleId: { type: String },
    avatar: { type: String },
    resetToken: { type: String },
    resetTokenExpiry: { type: Date },
    securityPinHash: { type: String, default: null },
    securityPinEnabled: { type: Boolean, default: false },
}, { timestamps: true });

const User = mongoose.model("user", userSchema);

module.exports = User;
