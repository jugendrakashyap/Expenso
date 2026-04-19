const mongoose = require("mongoose");

const slotSchema = new mongoose.Schema({
    startTime: { type: String, required: true }, // e.g. "06:00"
    endTime: { type: String, required: true },   // e.g. "08:00"
    task: { type: String, required: true },
    color: { type: String, default: "bg-gray-500" },
    status: { type: String, enum: ["PENDING", "IN_PROGRESS", "COMPLETED", "MISSED"], default: "PENDING" }
}, { _id: true });

const timetableSchema = new mongoose.Schema({
    planType: { 
        type: String, 
        enum: ["YEARLY", "MONTHLY", "WEEKLY", "DAILY"], 
        required: true 
    },
    year: { type: Number, required: true },
    month: { type: Number }, // 1-12
    week: { type: Number },  // week of the month or year
    day: { type: String },   // "Monday" or specific YYYY-MM-DD
    slots: [slotSchema],     // Timing slots primarily used for DAILY
    goals: [{                // Broad goals for YEAR/MONTH/WEEK
        title: { type: String },
        isCompleted: { type: Boolean, default: false }
    }]
}, { timestamps: true });

const timetableModel = mongoose.model("timetable", timetableSchema);
module.exports = timetableModel;
