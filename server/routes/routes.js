const route = require("express").Router();
const { signup, login, googleAuth, forgotPassword, resetPassword, deleteAccount } = require("../controller/authController");
const { home, addEntry, updateEntry, deleteEntry, getEntries, getInstallments, addInstallment } = require("../controller/addEntry");
const { learnings } = require("../controller/progress");
const { addContact, getContacts } = require("../controller/contact");
const { saveTimetable, getTimetables, fetchActivityLogs } = require("../controller/timetableController");
const authMiddleware = require("../middleware/auth");
const { getNotes, addNote, updateNote, deleteNote } = require("../controller/addNote");

route.get("/", home);
route.post("/auth/signup", signup);
route.post("/auth/login", login);
route.post("/auth/google", googleAuth);
route.post("/auth/forgot-password", forgotPassword);
route.post("/auth/reset-password", resetPassword);
route.delete("/auth/delete-account", authMiddleware, deleteAccount);
route.post("/auth/delete-account", authMiddleware, deleteAccount);

route.get('/learnings', learnings);

route.post("/entry", authMiddleware, addEntry);
route.post("/update-entry", authMiddleware, updateEntry);
route.post("/delete", authMiddleware, deleteEntry);
route.get('/entries', authMiddleware, getEntries);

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

module.exports = route;