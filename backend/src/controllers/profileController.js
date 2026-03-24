const { sanitizeUser } = require("../utils/response");
const { logInfo } = require("../utils/logger");

function parseNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

async function updatePreferences(req, res) {
  const { goals = {}, bodyweight, name } = req.body || {};
  logInfo("PROFILE", "Updating user preferences", {
    requestId: req.requestId,
    userId: String(req.user._id),
    goals,
    bodyweight,
    name: name || null,
  });

  req.user.name = typeof name === "string" && name.trim() ? name.trim() : req.user.name;
  req.user.bodyweight = parseNumber(bodyweight, req.user.bodyweight);
  req.user.goals = {
    bench: parseNumber(goals.bench, req.user.goals.bench),
    squat: parseNumber(goals.squat, req.user.goals.squat),
    deadlift: parseNumber(goals.deadlift, req.user.goals.deadlift),
  };

  await req.user.save();

  return res.status(200).json({
    user: sanitizeUser(req.user),
  });
}

module.exports = {
  updatePreferences,
};
