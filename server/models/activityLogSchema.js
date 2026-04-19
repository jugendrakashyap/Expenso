const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema({
    module: { type: String, required: true }, // e.g., "Timetable", "Budget", "Study"
    action: { type: String, required: true }, // e.g., "CREATED_SLOT", "UPDATED_GOAL", "COMPLETED_TASK"
    description: { type: String },            // "Completed DSA Practice slot from 06:00 to 08:00"
    metadata: { type: Object },               // Store arbitrary JSON data matching the action
    date: { type: Date, default: Date.now }
}, { timestamps: true });

const activityLogModel = mongoose.model("activityLog", activityLogSchema);
module.exports = activityLogModel;
