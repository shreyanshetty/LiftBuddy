const express = require("express");
const {
  linkHevyAccount,
  getCurrentUser,
  syncHevyData,
} = require("../controllers/authController");
const { authenticateUser } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/hevy-link", linkHevyAccount);
router.get("/me", authenticateUser, getCurrentUser);
router.post("/sync", authenticateUser, syncHevyData);

module.exports = router;
