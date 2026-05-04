const Note = require("../models/noteSchema");

const addNote = async (req, res) => {
    try {
        const { title, content } = req.body;
        const note = new Note({ title, content });
        await note.save();
        res.status(201).json({ message: "Note Created successfuly!" });
    }
    catch (err) {
        console.log("error: " + err);
        res.status(500).json({ message: "Something went wrong!", error: err.message });
    }
}

const getNotes = async (req, res) => {
    try {
        const notes = await Note.find();
        res.status(200).json(notes);
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: err.message });
    }
}

const updateNote = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content } = req.body;
        const updatedNote = await Note.findByIdAndUpdate(id, { title, content }, { new: true });
        if (!updatedNote) return res.status(404).json({ message: "Note not found" });
        res.status(200).json(updatedNote);
    } catch (err) {
        console.log("error: " + err);
        res.status(500).json({ message: "Something went wrong!", error: err.message });
    }
}

const deleteNote = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedNote = await Note.findByIdAndDelete(id);
        if (!deletedNote) return res.status(404).json({ message: "Note not found" });
        res.status(200).json({ message: "Note deleted successfully!" });
    } catch (err) {
        console.log("error: " + err);
        res.status(500).json({ message: "Something went wrong!", error: err.message });
    }
}

module.exports = { addNote, getNotes, updateNote, deleteNote };