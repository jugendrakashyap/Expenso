const mongoose = require("mongoose");

const learningSchema = new mongoose.Schema({
    id: { type: Number },
    name: { type: String },
    category: { type: String },
    chapters: { type: Array },
    status: { type: String },
    progress: { type: Number }
});

const learning = new mongoose.model("learning", learningSchema);

module.exports = learning;