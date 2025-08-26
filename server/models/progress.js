const mongoose = require("mongoose");

const learningSchema = new mongoose.Schema({
    id: {type: Number},
    name: {type: String},
    category: {type: String},
    chapters: {type: Array}
});

const learning = new mongoose.model("learning", learningSchema);

module.exports = learning;