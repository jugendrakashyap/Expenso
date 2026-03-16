const express = require('express');
const bodyParser = require("body-parser");
const cors = require("cors");
const app = express();
const https = require("https");

const connectDb = require("../config/db")
const route = require("../routes/routes");

connectDb();

app.use(express.json());
// app.use(bodyParser.json());
// app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors({ origin: "*" }));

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