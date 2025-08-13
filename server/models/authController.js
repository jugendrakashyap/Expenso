const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username : { type: String },
    name: { type: String },
    email: { type: String },
    mobile: { type: Number },
    password: { type: String }
});

const User = new mongoose.model("user", userSchema);

module.exports = User;