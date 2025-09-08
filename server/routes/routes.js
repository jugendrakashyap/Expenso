const route = require("express").Router();
const { signup, login } = require("../controller/authController");
const { home, addEntry, updateEntry, deleteEntry, getEntries, getInstallments, addInstallment } = require("../controller/addEntry");
const { addFood, updateFood, getFoods, getKitchenItems } = require("../controller/kitchen");
const { learnings } = require("../controller/progress");

route.get("/", home);
route.post("/signup", signup);
route.post("/login", login);

route.get('/learnings', learnings)

route.post("/entry", addEntry);
route.post("/update-entry", updateEntry);
route.post("/delete", deleteEntry);
route.get('/entries', getEntries);

route.post("/add-food", addFood);
route.post("/update-food", updateFood);
route.get("/foods", getFoods);
route.get("/kitchen-items", getKitchenItems);

route.post("/add-installment", addInstallment);
route.get("/installments", getInstallments);

module.exports = route;