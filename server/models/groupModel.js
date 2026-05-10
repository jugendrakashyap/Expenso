const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
    name: { type: String, required: true },
    type: { type: String, required: true },
    startDate: Date,
    endDate: Date,
    members: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        joinedAt: { type: Date, default: Date.now }
    }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' }
}, { timestamps: true });

const Group = mongoose.model('group', groupSchema);
module.exports = { Group };