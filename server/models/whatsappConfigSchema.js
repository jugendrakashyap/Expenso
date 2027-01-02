const mongoose = require('mongoose');

const whatsappConfigSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true,
    unique: true,
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true,
  },
  isConnected: {
    type: Boolean,
    default: true,
  },
  notifyExpenses: {
    type: Boolean,
    default: true,
  },
  notifyReminders: {
    type: Boolean,
    default: true,
  },
  notifyBudgetAlerts: {
    type: Boolean,
    default: true,
  },
  notifyEmiAlerts: {
    type: Boolean,
    default: true,
  },
  callmebotApiKey: {
    type: String,
    default: '',
    trim: true,
  },
  lastEmiCheckAt: {
    type: Date,
    default: null,
  },
  connectedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('whatsappConfig', whatsappConfigSchema);
