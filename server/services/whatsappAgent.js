const WhatsappConfig = require('../models/whatsappConfigSchema');
const User = require('../models/authController');
const Loan = require('../models/loanSchema');
const Installment = require('../models/Installment');

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function toIstParts(date = new Date()) {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  return {
    year: ist.getUTCFullYear(),
    month: ist.getUTCMonth(),
    day: ist.getUTCDate(),
    hour: ist.getUTCHours(),
    minute: ist.getUTCMinutes(),
    key: `${ist.getUTCFullYear()}-${String(ist.getUTCMonth() + 1).padStart(2, '0')}-${String(ist.getUTCDate()).padStart(2, '0')}`,
  };
}

function daysUntilInIst(dueDate, now = new Date()) {
  const due = toIstParts(new Date(dueDate));
  const today = toIstParts(now);
  const dueUtc = Date.UTC(due.year, due.month, due.day);
  const todayUtc = Date.UTC(today.year, today.month, today.day);
  return Math.round((dueUtc - todayUtc) / DAY_MS);
}

function formatINR(value) {
  return `₹${Math.round(Number(value) || 0).toLocaleString('en-IN')}`;
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

function cleanPhone(phone) {
  return String(phone || '').replace(/[^0-9+]/g, '');
}

async function sendCallMeBotMessage(phoneNumber, apiKey, messageText) {
  const formatted = cleanPhone(phoneNumber);
  const waClean = formatted.replace(/^\+/, '');
  const waUrl = `https://wa.me/${waClean}?text=${encodeURIComponent(messageText)}`;
  const effectiveKey = String(apiKey || process.env.CALLMEBOT_API_KEY || '').trim();

  if (!effectiveKey) {
    return {
      sent: false,
      provider: 'wa.me-fallback',
      reason: 'CallMeBot API key is not configured yet.',
      waUrl,
    };
  }

  const url = new URL('https://api.callmebot.com/whatsapp.php');
  url.searchParams.set('phone', formatted.startsWith('+') ? formatted : `+${waClean}`);
  url.searchParams.set('text', messageText);
  url.searchParams.set('apikey', effectiveKey);

  const res = await fetch(url.toString(), { method: 'GET' });
  const body = await res.text();

  if (!res.ok || /error|invalid|apikey is wrong/i.test(body)) {
    throw new Error(`CallMeBot error (${res.status}): ${body.slice(0, 180)}`);
  }

  return {
    sent: true,
    provider: 'callmebot',
    waUrl,
    detail: body.slice(0, 180),
  };
}

async function findDueEmiAlerts(userEmail, { includeAlreadyAlerted = false, now = new Date() } = {}) {
  const activeLoans = await Loan.find({ userEmail, status: { $ne: 'Closed' } }).lean();
  if (activeLoans.length === 0) return [];

  const loanMap = new Map(activeLoans.map((l) => [String(l._id), l]));
  const pendingRows = await Installment.find({
    loanId: { $in: activeLoans.map((l) => l._id) },
    status: 'Pending',
  })
    .sort({ dueDate: 1, installmentNo: 1 })
    .lean();

  const matches = [];
  for (const row of pendingRows) {
    if (!row.dueDate) continue;
    const daysUntil = daysUntilInIst(row.dueDate, now);
    // Only 3 days before ('3d') and on due date ('0d')
    if (daysUntil !== 3 && daysUntil !== 0) continue;

    const stage = daysUntil === 3 ? '3d' : '0d';
    const alerted = Array.isArray(row.alertedStages) ? row.alertedStages : [];
    if (!includeAlreadyAlerted && alerted.includes(stage)) continue;

    const loan = loanMap.get(String(row.loanId));
    matches.push({
      installmentId: row._id,
      loanId: row.loanId,
      loanName: loan?.name || 'Loan',
      lender: loan?.lender || '',
      installmentNo: row.installmentNo,
      EMI: row.EMI,
      dueDate: row.dueDate,
      daysUntil,
      stage,
      alreadyAlerted: alerted.includes(stage),
    });
  }

  return matches;
}

function buildEmiAlertMessage(alerts) {
  const dueToday = alerts.filter((a) => a.stage === '0d');
  const dueIn3Days = alerts.filter((a) => a.stage === '3d');
  const lines = ['*Expenso EMI Alert*', ''];

  if (dueToday.length > 0) {
    const todayTotal = dueToday.reduce((s, a) => s + (Number(a.EMI) || 0), 0);
    lines.push(`*DUE TODAY (${formatINR(todayTotal)}):*`);
    dueToday.forEach((a) => {
      lines.push(`- ${a.loanName} (#${a.installmentNo}): ${formatINR(a.EMI)} (${formatDate(a.dueDate)})`);
    });
    lines.push('');
  }

  if (dueIn3Days.length > 0) {
    const soonTotal = dueIn3Days.reduce((s, a) => s + (Number(a.EMI) || 0), 0);
    lines.push(`*DUE IN 3 DAYS (${formatINR(soonTotal)}):*`);
    dueIn3Days.forEach((a) => {
      lines.push(`- ${a.loanName} (#${a.installmentNo}): ${formatINR(a.EMI)} (${formatDate(a.dueDate)})`);
    });
    lines.push('');
  }

  lines.push('Open Expenso -> Finance -> Loans to mark paid once completed.');
  return lines.join('\n');
}

async function runEmiAlertCheckForConfig(config, { force = false } = {}) {
  if (!config || !config.isConnected || !config.phoneNumber) {
    return { skipped: true, reason: 'WhatsApp not connected', alerts: [] };
  }

  const user = await User.findById(config.userId).lean();
  if (!user?.email) {
    return { skipped: true, reason: 'User not found', alerts: [] };
  }

  const alerts = await findDueEmiAlerts(user.email, { includeAlreadyAlerted: force });
  config.lastEmiCheckAt = new Date();
  await config.save();

  if (alerts.length === 0) {
    return { skipped: false, sent: false, message: 'No EMIs due today or in 3 days.', alerts: [] };
  }

  const messageText = buildEmiAlertMessage(alerts);
  const delivery = await sendCallMeBotMessage(config.phoneNumber, config.callmebotApiKey, messageText);

  if (delivery.sent) {
    for (const a of alerts) {
      await Installment.updateOne(
        { _id: a.installmentId },
        { $addToSet: { alertedStages: a.stage } }
      );
    }
  }

  return {
    skipped: false,
    sent: delivery.sent,
    provider: delivery.provider,
    reason: delivery.reason,
    waUrl: delivery.waUrl,
    messageText,
    alerts,
  };
}

let lastRunIstDate = '';
let schedulerTimer = null;

async function runDailyEmiAlertAgent() {
  try {
    const configs = await WhatsappConfig.find({ isConnected: true, notifyEmiAlerts: { $ne: false } });
    for (const config of configs) {
      try {
        const result = await runEmiAlertCheckForConfig(config);
        if (result.alerts?.length > 0) {
          console.log(
            `[WhatsApp EMI Agent] user=${config.userId} alerts=${result.alerts.length} sent=${result.sent} provider=${result.provider}`
          );
        }
      } catch (err) {
        console.error(`[WhatsApp EMI Agent] Failed for user=${config.userId}:`, err.message);
      }
    }
  } catch (err) {
    console.error('[WhatsApp EMI Agent] Scheduler query failed:', err.message);
  }
}

function startEmiAlertScheduler() {
  if (schedulerTimer) return;

  const tick = async () => {
    const nowIst = toIstParts(new Date());
    // Trigger once per IST calendar day on or after 9:00 AM IST
    if (nowIst.hour >= 9 && lastRunIstDate !== nowIst.key) {
      lastRunIstDate = nowIst.key;
      await runDailyEmiAlertAgent();
    }
  };

  // Run initial check shortly after boot, then every 15 minutes
  setTimeout(tick, 15_000);
  schedulerTimer = setInterval(tick, 15 * 60 * 1000);
  console.log('[WhatsApp EMI Agent] Scheduler started (daily at 09:00 AM IST, stages: 3d & 0d)');
}

module.exports = {
  sendCallMeBotMessage,
  findDueEmiAlerts,
  buildEmiAlertMessage,
  runEmiAlertCheckForConfig,
  runDailyEmiAlertAgent,
  startEmiAlertScheduler,
  daysUntilInIst,
};
