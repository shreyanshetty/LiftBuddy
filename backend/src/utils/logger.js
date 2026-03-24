const crypto = require("crypto");

function formatPayload(payload) {
  return payload ? ` ${JSON.stringify(payload)}` : "";
}

function log(level, scope, message, payload) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${level}] [${scope}] ${message}${formatPayload(payload)}`);
}

function logInfo(scope, message, payload) {
  log("INFO", scope, message, payload);
}

function logWarn(scope, message, payload) {
  log("WARN", scope, message, payload);
}

function logError(scope, message, payload) {
  log("ERROR", scope, message, payload);
}

function createRequestId() {
  return crypto.randomBytes(4).toString("hex");
}

module.exports = {
  logInfo,
  logWarn,
  logError,
  createRequestId,
};
