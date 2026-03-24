const mongoose = require("mongoose");
const { logError, logInfo } = require("../utils/logger");

async function connectDb() {
  const mongoUri =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/bds-strength-dashboard";

  logInfo("DB", "Attempting MongoDB connection", { mongoUri });
  await mongoose.connect(mongoUri);
  logInfo("DB", "MongoDB connected successfully");
}

module.exports = {
  connectDb,
};
