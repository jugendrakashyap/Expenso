const addEntryModel = require("../models/addEntrySchema");
const installment = require("../models/Installment");

const home = (req, res) => {
  res.json({ message: "This is '/' route!" });
}

const addEntry = async (req, res) => {
  try {
    const { amount, date, incomeSource, expenses, expenseDates, expenseTypes, expenseCategories } = req.body;
    const entry = await addEntryModel({ amount, date, incomeSource, expenses, expenseDates, expenseTypes, expenseCategories });
    await entry.save();
    res.status(201).json({ message: "Entry added successfuly!" });
  }
  catch (err) {
    console.log("error: " + err);
    res.json({ message: "Something went wrong!", error: err.message });
  }
}

const updateEntry = async (req, res) => {
  try {
    const { id, amount, date, incomeSource, expenses, expenseDates, expenseTypes, expenseCategories } = req.body;
    await addEntryModel.findOneAndUpdate({ _id: id }, { $set: { amount, date, incomeSource, expenses, expenseDates, expenseTypes, expenseCategories } });
    res.status(200).json({ message: "Entry updated successfully!" });
  }
  catch (err) {
    console.log(err);
    res.status(400).json({ message: err.message });
  }
}

const deleteEntry = async (req, res) => {
  try {
    const { id } = req.body;
    console.log(id)
    await addEntryModel.findOneAndDelete({ _id: id });
    res.status(200).json({ message: "Entry deleted successfully!" });
  }
  catch (err) {
    console.log(err);
    res.status(404).json({ message: err.message });
  }
}

const getEntries = async (req, res) => {
  const getEntries = await addEntryModel.find().sort({ date: -1 });
  res.status(200).json(getEntries);
}

const addInstallment = async (req, res) => {
  try {
    const { installmentNo, dueDate, EMI, principle, interest, balance, remark } = req.body;
    const data = await installment({ installmentNo, dueDate, EMI, principle, interest, balance, remark });
    await data.save();
    res.status(201).json({ message: "Data saved successfully!" })
  }
  catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
}

const getInstallments = async (req, res) => {
  try {
    const data = await installment.find();
    console.log(data)
    res.status(200).json({ message: "Data fetched successfully!", data })
  }
  catch (err) {
    res.status(500).json({ message: err.message })
  }
}

module.exports = { home, addEntry, updateEntry, deleteEntry, getEntries, getInstallments, addInstallment };