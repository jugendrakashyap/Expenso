const bcrypt = require("bcryptjs");
const User = require("../models/authController");

const PIN_REGEX = /^\d{6}$/;

async function findUserFromReq(req) {
  if (req.user?.email) {
    return User.findOne({ email: req.user.email });
  }
  if (req.userId) {
    return User.findById(req.userId);
  }
  return null;
}

const getPinStatus = async (req, res) => {
  try {
    const user = await findUserFromReq(req);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.status(200).json({
      hasPin: Boolean(user.securityPinHash),
      enabled: Boolean(user.securityPinEnabled && user.securityPinHash),
    });
  } catch (err) {
    console.error("getPinStatus error:", err);
    return res.status(500).json({ message: "Failed to check security PIN status" });
  }
};

const setupPin = async (req, res) => {
  try {
    const { currentPin, newPin } = req.body;
    const pinStr = String(newPin || "").trim();

    if (!PIN_REGEX.test(pinStr)) {
      return res.status(400).json({ message: "Security PIN must be exactly 6 digits" });
    }

    const user = await findUserFromReq(req);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.securityPinEnabled && user.securityPinHash) {
      if (!currentPin) {
        return res.status(400).json({ message: "Current security PIN is required" });
      }
      const match = await bcrypt.compare(String(currentPin).trim(), user.securityPinHash);
      if (!match) {
        return res.status(403).json({ message: "Current security PIN is incorrect" });
      }
    }

    user.securityPinHash = await bcrypt.hash(pinStr, 10);
    user.securityPinEnabled = true;
    await user.save();

    return res.status(200).json({
      message: "Security PIN saved successfully!",
      hasPin: true,
      enabled: true,
    });
  } catch (err) {
    console.error("setupPin error:", err);
    return res.status(500).json({ message: "Failed to save security PIN" });
  }
};

const verifyPin = async (req, res) => {
  try {
    const { pin } = req.body;
    const user = await findUserFromReq(req);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.securityPinEnabled || !user.securityPinHash) {
      return res.status(200).json({ valid: true, enabled: false });
    }

    if (!pin) {
      return res.status(403).json({ valid: false, code: "PIN_REQUIRED", message: "Security PIN is required" });
    }

    const match = await bcrypt.compare(String(pin).trim(), user.securityPinHash);
    if (!match) {
      return res.status(403).json({ valid: false, code: "PIN_INVALID", message: "Incorrect security PIN" });
    }

    return res.status(200).json({ valid: true, enabled: true });
  } catch (err) {
    console.error("verifyPin error:", err);
    return res.status(500).json({ message: "Failed to verify security PIN" });
  }
};

const removePin = async (req, res) => {
  try {
    const currentPin = req.body?.currentPin || req.headers["x-security-pin"];
    const user = await findUserFromReq(req);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.securityPinEnabled && user.securityPinHash) {
      if (!currentPin) {
        return res.status(400).json({ message: "Current security PIN is required to remove it" });
      }
      const match = await bcrypt.compare(String(currentPin).trim(), user.securityPinHash);
      if (!match) {
        return res.status(403).json({ message: "Current security PIN is incorrect" });
      }
    }

    user.securityPinHash = null;
    user.securityPinEnabled = false;
    await user.save();

    return res.status(200).json({
      message: "Security PIN removed successfully!",
      hasPin: false,
      enabled: false,
    });
  } catch (err) {
    console.error("removePin error:", err);
    return res.status(500).json({ message: "Failed to remove security PIN" });
  }
};

// Reusable guard for destructive routes (delete loan / installment / budget entry)
async function requireSecurityPin(req, res) {
  const user = await findUserFromReq(req);
  if (!user || !user.securityPinEnabled || !user.securityPinHash) {
    return true;
  }

  const pin = req.body?.pin || req.headers["x-security-pin"];
  if (!pin) {
    res.status(403).json({
      code: "PIN_REQUIRED",
      message: "Security PIN required before deleting",
    });
    return false;
  }

  const match = await bcrypt.compare(String(pin).trim(), user.securityPinHash);
  if (!match) {
    res.status(403).json({
      code: "PIN_INVALID",
      message: "Incorrect security PIN",
    });
    return false;
  }

  return true;
}

module.exports = {
  getPinStatus,
  setupPin,
  verifyPin,
  removePin,
  requireSecurityPin,
};
