const breakfastModel = require("../models/breakfastSchema");

const addBreakfast = async (req, res) => {
    try {
        const { breakfastName, ingredients } = req.body;
        if (!breakfastName) return res.status(400).json({ message: "Not getting breakfast name from body!" })
        const data = await breakfastModel({ breakfastName, ingredients });
        data.save();
        res.status(201).json({ message: "Breakfast saved successfully!" });
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }
}

const getBreakfasts = async (req, res) => {
    try{
        const data = await breakfastModel.find();
        res.status(200).json(data);
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }
}

module.exports = { addBreakfast, getBreakfasts };