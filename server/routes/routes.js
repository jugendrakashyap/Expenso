const route = require("express").Router();
const { signup, login, googleAuth, forgotPassword, resetPassword } = require("../controller/authController");
const { home, addEntry, updateEntry, deleteEntry, getEntries, getInstallments, addInstallment } = require("../controller/addEntry");
const { addFood, updateFood, getFoods, getKitchenItems, toggleKitchenItem } = require("../controller/kitchen");
const { learnings } = require("../controller/progress");
const { addContact, getContacts } = require("../controller/contact");
const { saveTimetable, getTimetables, fetchActivityLogs } = require("../controller/timetableController");
const authMiddleware = require("../middleware/auth");
const { getNotes, addNote, updateNote, deleteNote } = require("../controller/addNote");
const { createGroupController, getGroups, getGroupById, joinGroup, deleteGroup } = require("../controller/createGroup");
const { addExpense, getGroupExpenses, getGroupBalances, updateExpense, deleteExpense } = require("../controller/expenseController");

route.get("/", home);
route.post("/auth/signup", signup);
route.post("/auth/login", login);
route.post("/auth/google", googleAuth);
route.post("/auth/forgot-password", forgotPassword);
route.post("/auth/reset-password", resetPassword);

route.get('/learnings', learnings)

route.post("/entry", authMiddleware, addEntry);
route.post("/update-entry", authMiddleware, updateEntry);
route.post("/delete", authMiddleware, deleteEntry);
route.get('/entries', authMiddleware, getEntries);

route.post("/add-food", authMiddleware, addFood);
route.post("/update-food", authMiddleware, updateFood);
route.get("/foods", authMiddleware, getFoods);
route.get("/kitchen-items", authMiddleware, getKitchenItems);
route.patch("/kitchen-item/:id/toggle", authMiddleware, toggleKitchenItem);

route.post("/add-installment", addInstallment);
route.get("/installments", getInstallments);

route.post("/contact", authMiddleware, addContact);
route.get("/contacts", authMiddleware, getContacts);

route.post("/timetable", saveTimetable);
route.get("/timetables", getTimetables);
route.get("/activity-logs", fetchActivityLogs);

route.get("/notes", getNotes);
route.post("/note", addNote);
route.put("/note/:id", updateNote);
route.delete("/note/:id", deleteNote);

// Money Split (Splitwise Clone) routes
route.post("/group", authMiddleware, createGroupController);
route.get("/groups", authMiddleware, getGroups);
route.get("/group/:groupId", authMiddleware, getGroupById);
route.post("/group/:groupId/join", authMiddleware, joinGroup);
route.delete("/group/:groupId", authMiddleware, deleteGroup);
route.post("/expense", authMiddleware, addExpense);
route.put("/expense/:expenseId", authMiddleware, updateExpense);
route.delete("/expense/:expenseId", authMiddleware, deleteExpense);
route.get("/group/:groupId/expenses", authMiddleware, getGroupExpenses);
route.get("/group/:groupId/balances", authMiddleware, getGroupBalances);

module.exports = route;