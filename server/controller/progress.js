const learning = require("../models/progress.js");

const learnings = async (req, res) => {
    try {
        const data = await learning.find();
        res.status(200).json(data);
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }
}

module.exports = { learnings };