const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    userEmail: { type: String, index: true },
    title: { type: String, required: true },
    content: { type: String },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
})

const Note = mongoose.model('Note', noteSchema);

module.exports = Note;