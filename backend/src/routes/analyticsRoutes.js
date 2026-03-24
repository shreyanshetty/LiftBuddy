const express = require("express");
const {
  getAnalytics,
  getLiftAnalytics,
  analyzeWorkouts,
} = require("../controllers/analyticsController");
const { authenticateUser } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticateUser);

router.get("/analytics", getAnalytics);
router.get("/analytics/:lift", getLiftAnalytics);
router.post("/strength/analyze", analyzeWorkouts);

module.exports = router;
