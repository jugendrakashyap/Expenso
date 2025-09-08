const foodModel = require("../models/foodSchema");
const kitchenItemModel = require("../models/kitchenItemSchema");

const addFood = async (req, res) => {
    try {
        const { category, foodName, ingredients, imgUrl, recipe } = req.body;
        if (!foodName) return res.status(400).json({ message: "Not getting food name from body!" })
        const data = await foodModel({ category, foodName, ingredients, imgUrl, recipe });
        data.save();
        res.status(201).json({ message: "Food saved successfully!" });
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }
}

const updateFood = async (req, res) => {
    try {
        const { id, category, foodName, ingredients, imgUrl, recipe } = req.body;
        await foodModel.findOneAndUpdate({ _id: id }, { $set: { category, foodName, ingredients, imgUrl, recipe } });
        res.status(201).json({ message: "Data saved successfully!" })
    }
    catch (err) {
        res.status(400).json({ message: err.message })
    }
}

const getFoods = async (req, res) => {
    try {
        const data = await foodModel.find();
        res.status(200).json(data);
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }
}

const getKitchenItems = async (req, res) => {
    try {
        const data = await kitchenItemModel.find();
        res.status(200).json(data);
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }
}

module.exports = { addFood, updateFood, getFoods, getKitchenItems };