const mongoose = require("mongoose");

// DAILY TASK SCHEMA
const dailyTaskSchema = new mongoose.Schema({
    time: { type: String, required: true }, // e.g., "08:00 AM"
    title: { type: String, required: true },
    category: { 
        type: String, 
        enum: ["Work", "Health", "Personal", "Productivity", "Growth", "Finance", "Social", "Other"],
        default: "Other"
    },
    completed: { type: Boolean, default: false }
}, { _id: true });

// WEEKLY DAY SCHEMA
const weeklyDaySchema = new mongoose.Schema({
    day: { type: String, required: true }, // e.g., "Mon", "Tue"
    tasks: [{ type: String }]
}, { _id: true });

// MONTHLY EVENT SCHEMA
const monthlyEventSchema = new mongoose.Schema({
    date: { type: String, required: true }, // e.g., "4th", "12th"
    title: { type: String, required: true },
    type: { type: String, default: "General" } // e.g., "Work", "Personal"
}, { _id: true });

// YEARLY QUARTER SCHEMA
const yearlyQuarterSchema = new mongoose.Schema({
    q: { type: String, required: true }, // e.g., "Q1"
    months: { type: String, required: true }, // e.g., "Jan - Mar"
    focus: { type: String, required: true },
    goals: [{ type: String }]
}, { _id: true });

const timetableSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' }, // Link to user
    type: { 
        type: String, 
        enum: ["DAILY", "WEEKLY", "MONTHLY", "YEARLY"], 
        required: true 
    },
    
    // ================= For DAILY =================
    date: { type: Date }, // Specific date for the daily plan
    dailyTasks: [dailyTaskSchema],

    // ================= For WEEKLY =================
    weekStartDate: { type: Date }, // Start date of the week
    weeklyPlan: [weeklyDaySchema], // Array of days (Mon-Sun)

    // ================= For MONTHLY =================
    month: { type: Number }, // 1-12
    year: { type: Number }, // e.g., 2026
    monthlyEvents: [monthlyEventSchema],

    // ================= For YEARLY =================
    yearlyPlan: [yearlyQuarterSchema] // Quarters (Q1-Q4)

}, { timestamps: true });

const Timetable = mongoose.model("timetable", timetableSchema);
module.exports = Timetable;
