const route = require("express").Router();
const { signup, login, googleAuth, forgotPassword, resetPassword, deleteAccount } = require("../controller/authController");
const { home, addEntry, updateEntry, deleteEntry, getEntries, getInstallments, addInstallment } = require("../controller/addEntry");
const { learnings } = require("../controller/progress");
const { addContact, getContacts } = require("../controller/contact");
const { saveTimetable, getTimetables, fetchActivityLogs } = require("../controller/timetableController");
const authMiddleware = require("../middleware/auth");
const { getNotes, addNote, updateNote, deleteNote } = require("../controller/addNote");
const {
    getGithubConfig,
    saveGithubConfig,
    getUserRepos,
    getRepoDetails,
    getRepoContents,
    getUserActivity,
} = require("../controller/githubController");
const {
    getWhatsappConfig,
    saveWhatsappConfig,
    disconnectWhatsapp,
    sendTestAlert,
} = require("../controller/whatsappController");
const {
    getLoans,
    createLoan,
    updateLoan,
    deleteLoan,
    addLoanInstallment,
    updateInstallment,
    deleteInstallment,
} = require("../controller/loanController");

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

// Loans & Installments
route.get("/loans", authMiddleware, getLoans);
route.post("/loans", authMiddleware, createLoan);
route.put("/loans/:id", authMiddleware, updateLoan);
route.delete("/loans/:id", authMiddleware, deleteLoan);
route.post("/loans/:id/installments", authMiddleware, addLoanInstallment);
route.put("/installments/:id", authMiddleware, updateInstallment);
route.delete("/installments/:id", authMiddleware, deleteInstallment);

route.post("/contact", authMiddleware, addContact);
route.get("/contacts", authMiddleware, getContacts);

route.post("/timetable", saveTimetable);
route.get("/timetables", getTimetables);
route.get("/activity-logs", fetchActivityLogs);

route.get("/notes", getNotes);
route.post("/note", addNote);
route.put("/note/:id", updateNote);
route.delete("/note/:id", deleteNote);

// GitHub Integrations
route.get("/github/config", authMiddleware, getGithubConfig);
route.post("/github/config", authMiddleware, saveGithubConfig);
route.get("/github/repos", authMiddleware, getUserRepos);
route.get("/github/repo", authMiddleware, getRepoDetails);
route.get("/github/contents", authMiddleware, getRepoContents);
route.get("/github/activity", authMiddleware, getUserActivity);

// WhatsApp Integrations
route.get("/whatsapp/config", authMiddleware, getWhatsappConfig);
route.post("/whatsapp/config", authMiddleware, saveWhatsappConfig);
route.post("/whatsapp/disconnect", authMiddleware, disconnectWhatsapp);
route.post("/whatsapp/send-test-alert", authMiddleware, sendTestAlert);

module.exports = route;