const User = require("../models/User");
const { encryptValue, hashApiKey } = require("../utils/crypto");
const { sanitizeUser } = require("../utils/response");
const { signToken } = require("../utils/token");
const { validateHevyApiKey, syncHevyWorkoutsForUser } = require("../services/hevyService");
const { logError, logInfo } = require("../utils/logger");

async function linkHevyAccount(req, res) {
  try {
    const { apiKey, name, bodyweight } = req.body || {};
    logInfo("AUTH", "Hevy link request received", {
      requestId: req.requestId,
      hasApiKey: Boolean(apiKey),
      name: name || null,
    });

    if (!apiKey) {
      logError("AUTH", "Missing Hevy API key", {
        requestId: req.requestId,
      });
      return res.status(400).json({ error: "Hevy API key is required." });
    }

    logInfo("AUTH", "Validating Hevy API key", {
      requestId: req.requestId,
    });
    await validateHevyApiKey(apiKey);

    const apiKeyHash = hashApiKey(apiKey);
    let user = await User.findOne({ hevyApiKeyHash: apiKeyHash });
    logInfo("AUTH", "User lookup completed", {
      requestId: req.requestId,
      existingUser: Boolean(user),
    });

    if (!user) {
      user = await User.create({
        name: name?.trim() || "Hevy Athlete",
        bodyweight: Number(bodyweight) > 0 ? Number(bodyweight) : 82.5,
        hevyApiKeyEncrypted: encryptValue(apiKey),
        hevyApiKeyHash: apiKeyHash,
      });
      logInfo("AUTH", "Created new user from Hevy link", {
        requestId: req.requestId,
        userId: String(user._id),
      });
    } else {
      user.name = name?.trim() || user.name;
      user.bodyweight = Number(bodyweight) > 0 ? Number(bodyweight) : user.bodyweight;
      user.hevyApiKeyEncrypted = encryptValue(apiKey);
      await user.save();
      logInfo("AUTH", "Updated existing linked user", {
        requestId: req.requestId,
        userId: String(user._id),
      });
    }

    logInfo("AUTH", "Starting Hevy sync after link", {
      requestId: req.requestId,
      userId: String(user._id),
    });
    await syncHevyWorkoutsForUser(user);

    const token = signToken({ userId: user._id });
    logInfo("AUTH", "Hevy link completed successfully", {
      requestId: req.requestId,
      userId: String(user._id),
    });

    return res.status(200).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    logError("AUTH", "Hevy link failed", {
      requestId: req.requestId,
      message: error.message,
    });
    return res.status(400).json({
      error: "Unable to link Hevy account. Please verify your API key.",
      detail: error.message,
    });
  }
}

function getCurrentUser(req, res) {
  logInfo("AUTH", "Fetching current user", {
    requestId: req.requestId,
    userId: String(req.user._id),
  });
  return res.status(200).json({
    user: sanitizeUser(req.user),
  });
}

async function syncHevyData(req, res) {
  try {
    logInfo("AUTH", "Manual Hevy sync requested", {
      requestId: req.requestId,
      userId: String(req.user._id),
    });
    const syncResult = await syncHevyWorkoutsForUser(req.user);
    logInfo("AUTH", "Manual Hevy sync completed", {
      requestId: req.requestId,
      userId: String(req.user._id),
      syncedCount: syncResult.syncedCount,
    });

    return res.status(200).json({
      message: "Hevy data synced successfully.",
      sync: syncResult,
      user: sanitizeUser(req.user),
    });
  } catch (error) {
    logError("AUTH", "Manual Hevy sync failed", {
      requestId: req.requestId,
      userId: String(req.user._id),
      message: error.message,
    });
    return res.status(500).json({
      error: "Failed to sync Hevy data.",
      detail: error.message,
    });
  }
}

module.exports = {
  linkHevyAccount,
  getCurrentUser,
  syncHevyData,
};
