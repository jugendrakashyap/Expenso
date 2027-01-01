const Note = require("../models/noteSchema");

const addNote = async (req, res) => {
    try {
        const { title, content } = req.body;
        const note = new Note({ userEmail: req.user.email, title, content });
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
        const notes = await Note.find({ userEmail: req.user.email });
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
        const updatedNote = await Note.findOneAndUpdate(
            { _id: id, userEmail: req.user.email },
            { title, content, updatedAt: Date.now() },
            { new: true }
        );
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
        const deletedNote = await Note.findOneAndDelete({ _id: id, userEmail: req.user.email });
        if (!deletedNote) return res.status(404).json({ message: "Note not found" });
        res.status(200).json({ message: "Note deleted successfully!" });
    } catch (err) {
        console.log("error: " + err);
        res.status(500).json({ message: "Something went wrong!", error: err.message });
    }
}

module.exports = { addNote, getNotes, updateNote, deleteNote };