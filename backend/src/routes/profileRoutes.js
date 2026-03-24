const express = require("express");
const { updatePreferences } = require("../controllers/profileController");
const { authenticateUser } = require("../middleware/authMiddleware");

const router = express.Router();

router.patch("/preferences", authenticateUser, updatePreferences);

module.exports = router;
