const Timetable = require('../models/timetableSchema');
const ActivityLog = require('../models/activityLogSchema');

// Utility function to log activities automatically
const logActivity = async (action, description, metadata = {}) => {
    try {
        await ActivityLog.create({
            module: 'Timetable',
            action,
            description,
            metadata
        });
    } catch (e) {
        console.error("Failed to log activity:", e);
    }
};

const saveTimetable = async (req, res) => {
    try {
        const { planType, year, month, week, day, slots, goals } = req.body;
        
        if (!planType || !year) {
            return res.status(400).json({ success: false, message: "planType and year are required" });
        }

        // Build precise targeting query
        const query = { planType, year };
        if (month !== undefined) query.month = month;
        if (week !== undefined) query.week = week;
        if (day !== undefined) query.day = day;

        // Upsert creates it if it doesn't exist, otherwise updates existing
        const updated = await Timetable.findOneAndUpdate(
            query,
            { planType, year, month, week, day, slots, goals },
            { upsert: true, new: true }
        );

        await logActivity("UPDATE_TIMETABLE", `Updated timetable for ${planType} ${day || year}`, { planType, year, day });

        return res.status(200).json({ success: true, data: updated, message: "Saved successfully!" });
    } catch (error) {
        console.error("Save Timetable Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

const getTimetables = async (req, res) => {
    try {
        // Find timetables based on query (e.g. ?planType=DAILY&year=2024&month=1)
        const data = await Timetable.find(req.query);
        return res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Get Timetable Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

const fetchActivityLogs = async (req, res) => {
    try {
        const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(100);
        return res.status(200).json({ success: true, data: logs });
    } catch (error) {
        console.error("Activity Logs Error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

module.exports = { saveTimetable, getTimetables, fetchActivityLogs };
