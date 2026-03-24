require("dotenv").config();

const app = require("./app");
const { connectDb } = require("./config/db");
const { logError, logInfo } = require("./utils/logger");

const PORT = process.env.PORT || 4000;

logInfo("SERVER", "Boot sequence started", { port: PORT });

connectDb()
  .then(() => {
    app.listen(PORT, () => {
      logInfo("SERVER", "Backend listening", { port: PORT });
    });
  })
  .catch((error) => {
    logError("SERVER", "Failed to start backend", {
      message: error.message,
    });
    process.exit(1);
  });
