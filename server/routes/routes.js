const route = require("express").Router();
const { signup, login } = require("../controller/authController");
const { home, addEntry, updateEntry, deleteEntry, getEntries, getInstallments, addInstallment } = require("../controller/addEntry");
const { addBreakfast, updateBreakfast, getBreakfasts, addFood, updateFood, getFoods } = require("../controller/kitchen");

route.get("/", home);
route.post("/signup", signup);
route.post("/login", login);

route.post("/entry", addEntry);
route.post("/update-entry", updateEntry);
route.post("/delete", deleteEntry);
route.get('/entries', getEntries);

route.post("/add-breakfast", addBreakfast);
route.post("/update-breakfast", updateBreakfast);
route.get("/breakfasts", getBreakfasts);

route.post("/add-food", addFood);
route.post("/update-food", updateFood);
route.get("/foods", getFoods);

route.post("/add-installment", addInstallment);
route.get("/installments", getInstallments);

module.exports = route;