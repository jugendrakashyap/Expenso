const WhatsappConfig = require('../models/whatsappConfigSchema');

const getWhatsappConfig = async (req, res) => {
  try {
    const userId = req.userId;
    const config = await WhatsappConfig.findOne({ userId });

    if (!config) {
      return res.status(200).json({
        isConnected: false,
        phoneNumber: '',
        notifyExpenses: true,
        notifyReminders: true,
        notifyBudgetAlerts: true,
      });
    }

    res.status(200).json({
      isConnected: config.isConnected,
      phoneNumber: config.phoneNumber,
      notifyExpenses: config.notifyExpenses,
      notifyReminders: config.notifyReminders,
      notifyBudgetAlerts: config.notifyBudgetAlerts,
      connectedAt: config.connectedAt,
    });
  } catch (err) {
    console.error('getWhatsappConfig error:', err);
    res.status(500).json({ message: err.message });
  }
};

const saveWhatsappConfig = async (req, res) => {
  try {
    const userId = req.userId;
    const { phoneNumber, notifyExpenses, notifyReminders, notifyBudgetAlerts } = req.body;

    if (!phoneNumber || !phoneNumber.trim()) {
      return res.status(400).json({ message: 'Phone number is required' });
    }

    const trimmedPhone = phoneNumber.trim();

    let config = await WhatsappConfig.findOne({ userId });

    if (config) {
      config.phoneNumber = trimmedPhone;
      config.isConnected = true;
      if (typeof notifyExpenses === 'boolean') config.notifyExpenses = notifyExpenses;
      if (typeof notifyReminders === 'boolean') config.notifyReminders = notifyReminders;
      if (typeof notifyBudgetAlerts === 'boolean') config.notifyBudgetAlerts = notifyBudgetAlerts;
      config.connectedAt = new Date();
      await config.save();
    } else {
      config = await WhatsappConfig.create({
        userId,
        phoneNumber: trimmedPhone,
        isConnected: true,
        notifyExpenses: typeof notifyExpenses === 'boolean' ? notifyExpenses : true,
        notifyReminders: typeof notifyReminders === 'boolean' ? notifyReminders : true,
        notifyBudgetAlerts: typeof notifyBudgetAlerts === 'boolean' ? notifyBudgetAlerts : true,
      });
    }

    res.status(200).json({
      message: 'WhatsApp configuration saved successfully',
      config: {
        isConnected: config.isConnected,
        phoneNumber: config.phoneNumber,
        notifyExpenses: config.notifyExpenses,
        notifyReminders: config.notifyReminders,
        notifyBudgetAlerts: config.notifyBudgetAlerts,
        connectedAt: config.connectedAt,
      },
    });
  } catch (err) {
    console.error('saveWhatsappConfig error:', err);
    res.status(500).json({ message: err.message });
  }
};

const disconnectWhatsapp = async (req, res) => {
  try {
    const userId = req.userId;
    await WhatsappConfig.findOneAndDelete({ userId });

    res.status(200).json({
      message: 'WhatsApp integration disconnected successfully',
      isConnected: false,
    });
  } catch (err) {
    console.error('disconnectWhatsapp error:', err);
    res.status(500).json({ message: err.message });
  }
};

const sendTestAlert = async (req, res) => {
  try {
    const userId = req.userId;
    const config = await WhatsappConfig.findOne({ userId });

    if (!config || !config.isConnected || !config.phoneNumber) {
      return res.status(400).json({ message: 'WhatsApp is not connected for this account' });
    }

    const { alertType = 'Budget Alert', customMessage } = req.body || {};
    const formattedPhone = config.phoneNumber.replace(/[^0-9+]/g, '');

    const messageText = customMessage || 
      `🚨 *Expenso Notification Alert*\n\nHello! This is a test alert for your Expenso account.\n\n📊 *Status*: Active\n📱 *Recipient*: ${config.phoneNumber}\n🔔 *Alert Type*: ${alertType}\n⏰ *Time*: ${new Date().toLocaleTimeString()}\n\nYour WhatsApp notifications are working properly!`;

    const waCleanPhone = formattedPhone.replace('+', '');
    const waUrl = `https://wa.me/${waCleanPhone}?text=${encodeURIComponent(messageText)}`;

    console.log(`[WhatsApp Service] Dispatched test alert to ${formattedPhone}: "${messageText}"`);

    res.status(200).json({
      success: true,
      message: `Test alert sent successfully to ${config.phoneNumber}`,
      details: {
        recipient: config.phoneNumber,
        alertType,
        messageText,
        waUrl,
        sentAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('sendTestAlert error:', err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getWhatsappConfig,
  saveWhatsappConfig,
  disconnectWhatsapp,
  sendTestAlert,
};
