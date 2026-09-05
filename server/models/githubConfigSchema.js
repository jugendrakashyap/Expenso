const mongoose = require("mongoose");

const githubConfigSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    githubUsername: { type: String, default: "" },
    githubToken: { type: String, default: "" },
}, { timestamps: true });

const GithubConfig = mongoose.model("GithubConfig", githubConfigSchema);

module.exports = GithubConfig;
