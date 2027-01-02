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
    previewEmiAlerts,
    sendEmiAlertsNow,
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
const {
    getPinStatus,
    setupPin,
    verifyPin,
    removePin,
} = require("../controller/securityPinController");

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

route.post("/add-installment", authMiddleware, addInstallment);
route.get("/installments", authMiddleware, getInstallments);

// Loans & Installments
route.get("/loans", authMiddleware, getLoans);
route.post("/loans", authMiddleware, createLoan);
route.put("/loans/:id", authMiddleware, updateLoan);
route.delete("/loans/:id", authMiddleware, deleteLoan);
route.post("/loans/:id/installments", authMiddleware, addLoanInstallment);
route.put("/installments/:id", authMiddleware, updateInstallment);
route.delete("/installments/:id", authMiddleware, deleteInstallment);

// Security PIN (App-wide destructive action verification)
route.get("/security-pin/status", authMiddleware, getPinStatus);
route.post("/security-pin/setup", authMiddleware, setupPin);
route.post("/security-pin/verify", authMiddleware, verifyPin);
route.delete("/security-pin", authMiddleware, removePin);

route.post("/contact", authMiddleware, addContact);
route.get("/contacts", authMiddleware, getContacts);

route.post("/timetable", authMiddleware, saveTimetable);
route.get("/timetables", authMiddleware, getTimetables);
route.get("/activity-logs", authMiddleware, fetchActivityLogs);

route.get("/notes", authMiddleware, getNotes);
route.post("/note", authMiddleware, addNote);
route.put("/note/:id", authMiddleware, updateNote);
route.delete("/note/:id", authMiddleware, deleteNote);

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
route.get("/whatsapp/emi-alerts/preview", authMiddleware, previewEmiAlerts);
route.post("/whatsapp/send-emi-alerts", authMiddleware, sendEmiAlertsNow);

module.exports = route;