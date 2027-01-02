const WhatsappConfig = require('../models/whatsappConfigSchema');
const User = require('../models/authController');
const {
  sendCallMeBotMessage,
  findDueEmiAlerts,
  runEmiAlertCheckForConfig,
} = require('../services/whatsappAgent');

function serializeConfig(config) {
  if (!config) {
    return {
      isConnected: false,
      phoneNumber: '',
      hasApiKey: Boolean(process.env.CALLMEBOT_API_KEY),
      notifyExpenses: true,
      notifyReminders: true,
      notifyBudgetAlerts: true,
      notifyEmiAlerts: true,
      lastEmiCheckAt: null,
    };
  }

  return {
    isConnected: config.isConnected,
    phoneNumber: config.phoneNumber,
    hasApiKey: Boolean(config.callmebotApiKey || process.env.CALLMEBOT_API_KEY),
    notifyExpenses: config.notifyExpenses,
    notifyReminders: config.notifyReminders,
    notifyBudgetAlerts: config.notifyBudgetAlerts,
    notifyEmiAlerts: config.notifyEmiAlerts !== false,
    lastEmiCheckAt: config.lastEmiCheckAt || null,
    connectedAt: config.connectedAt,
  };
}

const getWhatsappConfig = async (req, res) => {
  try {
    const config = await WhatsappConfig.findOne({ userId: req.userId });
    res.status(200).json(serializeConfig(config));
  } catch (err) {
    console.error('getWhatsappConfig error:', err);
    res.status(500).json({ message: err.message });
  }
};

const saveWhatsappConfig = async (req, res) => {
  try {
    const userId = req.userId;
    const {
      phoneNumber,
      callmebotApiKey,
      notifyExpenses,
      notifyReminders,
      notifyBudgetAlerts,
      notifyEmiAlerts,
    } = req.body;

    if (!phoneNumber || !phoneNumber.trim()) {
      return res.status(400).json({ message: 'Phone number is required' });
    }

    const trimmedPhone = phoneNumber.trim();
    const trimmedKey = typeof callmebotApiKey === 'string' ? callmebotApiKey.trim() : undefined;

    let config = await WhatsappConfig.findOne({ userId });

    if (config) {
      config.phoneNumber = trimmedPhone;
      config.isConnected = true;
      if (trimmedKey) config.callmebotApiKey = trimmedKey;
      if (typeof notifyExpenses === 'boolean') config.notifyExpenses = notifyExpenses;
      if (typeof notifyReminders === 'boolean') config.notifyReminders = notifyReminders;
      if (typeof notifyBudgetAlerts === 'boolean') config.notifyBudgetAlerts = notifyBudgetAlerts;
      if (typeof notifyEmiAlerts === 'boolean') config.notifyEmiAlerts = notifyEmiAlerts;
      config.connectedAt = new Date();
      await config.save();
    } else {
      config = await WhatsappConfig.create({
        userId,
        phoneNumber: trimmedPhone,
        callmebotApiKey: trimmedKey || '',
        isConnected: true,
        notifyExpenses: typeof notifyExpenses === 'boolean' ? notifyExpenses : true,
        notifyReminders: typeof notifyReminders === 'boolean' ? notifyReminders : true,
        notifyBudgetAlerts: typeof notifyBudgetAlerts === 'boolean' ? notifyBudgetAlerts : true,
        notifyEmiAlerts: typeof notifyEmiAlerts === 'boolean' ? notifyEmiAlerts : true,
      });
    }

    res.status(200).json({
      message: 'WhatsApp configuration saved successfully',
      config: serializeConfig(config),
    });
  } catch (err) {
    console.error('saveWhatsappConfig error:', err);
    res.status(500).json({ message: err.message });
  }
};

const disconnectWhatsapp = async (req, res) => {
  try {
    await WhatsappConfig.findOneAndDelete({ userId: req.userId });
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
    const config = await WhatsappConfig.findOne({ userId: req.userId });
    if (!config || !config.isConnected || !config.phoneNumber) {
      return res.status(400).json({ message: 'WhatsApp is not connected for this account' });
    }

    const { alertType = 'EMI Alert Agent Test', customMessage } = req.body || {};
    const messageText =
      customMessage ||
      `*Expenso WhatsApp Agent*\n\nTest alert delivered successfully!\nRecipient: ${config.phoneNumber}\nType: ${alertType}\nEMI Alerts: ${config.notifyEmiAlerts !== false ? 'Enabled (3 days before & on due date)' : 'Paused'}`;

    const delivery = await sendCallMeBotMessage(config.phoneNumber, config.callmebotApiKey, messageText);

    res.status(200).json({
      success: true,
      message: delivery.sent
        ? `WhatsApp alert delivered to ${config.phoneNumber} via CallMeBot!`
        : `CallMeBot API key missing — use the wa.me link or add your CallMeBot API key in Settings.`,
      details: {
        recipient: config.phoneNumber,
        alertType,
        messageText,
        sent: delivery.sent,
        provider: delivery.provider,
        waUrl: delivery.waUrl,
        sentAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('sendTestAlert error:', err);
    res.status(500).json({ message: err.message });
  }
};

const previewEmiAlerts = async (req, res) => {
  try {
    const user = await User.findById(req.userId).lean();
    if (!user?.email) {
      return res.status(404).json({ message: 'User not found' });
    }

    const alerts = await findDueEmiAlerts(user.email, { includeAlreadyAlerted: true });
    res.status(200).json({
      count: alerts.length,
      alerts,
    });
  } catch (err) {
    console.error('previewEmiAlerts error:', err);
    res.status(500).json({ message: err.message });
  }
};

const sendEmiAlertsNow = async (req, res) => {
  try {
    const config = await WhatsappConfig.findOne({ userId: req.userId });
    if (!config || !config.isConnected || !config.phoneNumber) {
      return res.status(400).json({ message: 'WhatsApp is not connected for this account' });
    }

    const force = Boolean(req.body?.force);
    const result = await runEmiAlertCheckForConfig(config, { force });

    if (result.alerts.length === 0) {
      return res.status(200).json({
        success: true,
        sent: false,
        message: 'No pending EMIs due today or in 3 days.',
        alerts: [],
      });
    }

    res.status(200).json({
      success: true,
      sent: result.sent,
      provider: result.provider,
      message: result.sent
        ? `Sent EMI alert for ${result.alerts.length} installment(s) to ${config.phoneNumber}!`
        : result.reason || 'CallMeBot API key missing — message prepared as wa.me link.',
      details: {
        messageText: result.messageText,
        waUrl: result.waUrl,
        alerts: result.alerts,
      },
    });
  } catch (err) {
    console.error('sendEmiAlertsNow error:', err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getWhatsappConfig,
  saveWhatsappConfig,
  disconnectWhatsapp,
  sendTestAlert,
  previewEmiAlerts,
  sendEmiAlertsNow,
};
