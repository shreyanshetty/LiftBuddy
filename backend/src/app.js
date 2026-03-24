const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const profileRoutes = require("./routes/profileRoutes");
const { createRequestId, logInfo, logWarn } = require("./utils/logger");

const app = express();

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  const requestId = createRequestId();
  const startedAt = Date.now();

  req.requestId = requestId;

  logInfo("HTTP", "Incoming request", {
    requestId,
    method: req.method,
    path: req.originalUrl,
  });

  res.on("finish", () => {
    logInfo("HTTP", "Request completed", {
      requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
    });
  });

  next();
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api", analyticsRoutes);
app.use((req, res) => {
  logWarn("HTTP", "Route not found", {
    requestId: req.requestId,
    method: req.method,
    path: req.originalUrl,
  });

  res.status(404).json({
    error: `Cannot ${req.method} ${req.originalUrl}`,
    requestId: req.requestId,
  });
});

module.exports = app;
