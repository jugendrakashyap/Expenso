const addEntryModel = require("../models/addEntrySchema");
const installment = require("../models/Installment");

const home = (req, res) => {
  res.json({ message: "This is homepage!" });
}

const addEntry = async (req, res) => {
  try {
    const { amount, date, expenses, expensesType, incomeSource } = req.body;

    console.log(amount, date, expenses, expensesType, incomeSource);
    const entry = await addEntryModel({ amount, date, expenses, expensesType, incomeSource });
    await entry.save();
    res.json({ message: "Entry added successfuly!" });
  }
  catch (err) {
    console.log("error: " + err);
    res.json({ message: "Something went wrong!", error: err.message });
  }
}

const getEntries = async (req, res) => {
  const getEntries = await addEntryModel.find({}, { expenses: 0, expensesType: 0 }).sort({ date: -1 });
  res.status(200).json(getEntries);
}

const addInstallment = async (req, res) => {
  try {
    const { installmentNo, dueDate, EMI, principle, interest, balance, remark } = req.body;
    console.log(req.body);
    const data = await installment({ installmentNo, dueDate, EMI, principle, interest, balance, remark });
    await data.save();
    res.status(201).json({ message: "Data saved successfully!"})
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

module.exports = { home, addEntry, getEntries, getInstallments, addInstallment };