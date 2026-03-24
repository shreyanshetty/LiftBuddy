const User = require("../models/User");
const { verifyToken } = require("../utils/token");
const { logError, logInfo } = require("../utils/logger");

async function authenticateUser(req, res, next) {
  try {
    const authorization = req.headers.authorization || "";
    const [scheme, token] = authorization.split(" ");
    logInfo("AUTH_MIDDLEWARE", "Authenticating request", {
      requestId: req.requestId,
      path: req.originalUrl,
      hasAuthorizationHeader: Boolean(authorization),
    });

    if (scheme !== "Bearer" || !token) {
      logError("AUTH_MIDDLEWARE", "Authentication header missing or invalid", {
        requestId: req.requestId,
        path: req.originalUrl,
      });
      return res.status(401).json({ error: "Authentication required." });
    }

    const payload = verifyToken(token);
    const user = await User.findById(payload.userId);

    if (!user) {
      logError("AUTH_MIDDLEWARE", "Authenticated user not found", {
        requestId: req.requestId,
      });
      return res.status(401).json({ error: "User session is no longer valid." });
    }

    req.user = user;
    logInfo("AUTH_MIDDLEWARE", "Authentication successful", {
      requestId: req.requestId,
      userId: String(user._id),
    });
    return next();
  } catch (error) {
    logError("AUTH_MIDDLEWARE", "Authentication failed", {
      requestId: req.requestId,
      message: error.message,
    });
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

module.exports = {
  authenticateUser,
};
