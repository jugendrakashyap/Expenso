const route = require("express").Router();
const { signup, login } = require("../controller/authController");
const { home, addEntry, getEntries, getIncomeSourceData, getInstallments, addInstallment } = require("../controller/addEntry");

route.get("/", home);
route.post("/signup", signup);
route.post("/login", login);
route.post("/entry", addEntry);
route.get('/entries', getEntries);
route.post("/income-source-data", getIncomeSourceData);
route.post("/add-installment", addInstallment);
route.get("/installments", getInstallments);

module.exports = route;