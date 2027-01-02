const express = require('express');
const bodyParser = require("body-parser");
const cors = require("cors");
const app = express();
const https = require("https");

const connectDb = require("../config/db")
const route = require("../routes/routes");
const { startEmiAlertScheduler } = require("../services/whatsappAgent");

connectDb();
startEmiAlertScheduler();

app.use(express.json());
// app.use(bodyParser.json());
// app.use(bodyParser.urlencoded({ extended: true }));
const allowedOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);

if (process.env.NODE_ENV !== "production") {
    allowedOrigins.push("http://localhost:3000", "http://127.0.0.1:3000");
}

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
}));

setInterval(() => {
    https.get("https://expenso-zvdm.onrender.com");
}, 10 * 60 * 1000); // every 10 minutes

app.use("/", route);

app.get("/test", (req, res) => {
    res.json({ message: "working fine" });
})

app.listen(4000, () => {
    console.log("server is running on http://localhost:4000");
})