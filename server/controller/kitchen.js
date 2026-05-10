const foodModel = require("../models/foodSchema");
const kitchenItemModel = require("../models/kitchenItemSchema");

const addFood = async (req, res) => {
    try {
        const { category, foodName, ingredients, imgUrl, recipe } = req.body;
        const userEmail = req.user.email;
        if (!foodName) return res.status(400).json({ message: "Not getting food name from body!" })
        if (category === 'Item') {
            const item = await kitchenItemModel({ userEmail, itemName: foodName, availability: true });
            await item.save();
            return res.status(201).json({ message: "Item saved successfully!" });
        }
        const data = await foodModel({ userEmail, category, foodName, ingredients, imgUrl, recipe });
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
        await foodModel.findOneAndUpdate(
            { _id: id, userEmail: req.user.email },
            { $set: { category, foodName, ingredients, imgUrl, recipe } }
        );
        res.status(201).json({ message: "Data saved successfully!" })
    }
    catch (err) {
        res.status(400).json({ message: err.message })
    }
}

const getFoods = async (req, res) => {
    try {
        const data = await foodModel.find({ userEmail: req.user.email });
        res.status(200).json(data);
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }
}

const getKitchenItems = async (req, res) => {
    try {
        const data = await kitchenItemModel.find({ userEmail: req.user.email });
        res.status(200).json(data);
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }
}

const toggleKitchenItem = async (req, res) => {
    try {
        const { id } = req.params;
        const item = await kitchenItemModel.findOne({ _id: id, userEmail: req.user.email });
        if (!item) return res.status(404).json({ message: "Item not found" });
        item.availability = !item.availability;
        await item.save();
        res.status(200).json(item);
    }
    catch (err) {
        res.status(400).json({ message: err.message });
    }
}

module.exports = { addFood, updateFood, getFoods, getKitchenItems, toggleKitchenItem };