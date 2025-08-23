const breakfastModel = require("../models/breakfastSchema");

const addBreakfast = async (req, res) => {
    try {
        const { breakfastName, ingredients, imgUrl } = req.body;
        if (!breakfastName) return res.status(400).json({ message: "Not getting breakfast name from body!" })
        const data = await breakfastModel({ breakfastName, ingredients, imgUrl });
        data.save();
        res.status(201).json({ message: "Breakfast saved successfully!" });
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }
}

const updateBreakfast = async (req, res) => {
    try {
        const { id, breakfastName, ingredients, imgUrl } = req.body;
        await breakfastModel.findOneAndUpdate({ _id: id }, { $set: { breakfastName, ingredients, imgUrl } });
        res.status(201).json({ message: "Data saved successfully!" })
    }
    catch (err) {
        res.status(400).json({ message: err.message })
    }
}

const getBreakfasts = async (req, res) => {
    try {
        const data = await breakfastModel.find();
        res.status(200).json(data);
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }
}

module.exports = { addBreakfast, updateBreakfast, getBreakfasts };