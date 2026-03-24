const Workout = require("../models/Workout");
const { analyzeStrengthProgress } = require("../services/strengthAnalysisService");
const { filterSeriesByTimeframe } = require("../utils/timeframe");
const { logError, logInfo } = require("../utils/logger");

async function getStoredWorkouts(userId) {
  logInfo("ANALYTICS", "Loading stored workouts", {
    userId: String(userId),
  });
  const workouts = await Workout.find({ user: userId }).sort({ date: 1 }).lean();

  return workouts.map((workout) => ({
    date: workout.date,
    exercises: workout.exercises,
  }));
}

async function getAnalytics(req, res) {
  try {
    const workouts = await getStoredWorkouts(req.user._id);
    logInfo("ANALYTICS", "Generating dashboard analytics", {
      requestId: req.requestId,
      userId: String(req.user._id),
      workoutCount: workouts.length,
    });
    const data = analyzeStrengthProgress({
      workouts,
      goals: req.user.goals,
      bodyweight: req.user.bodyweight,
    });

    return res.status(200).json({
      bodyweight: req.user.bodyweight,
      goals: req.user.goals,
      data,
    });
  } catch (error) {
    logError("ANALYTICS", "Failed to load dashboard analytics", {
      requestId: req.requestId,
      userId: String(req.user._id),
      message: error.message,
    });
    return res.status(500).json({
      error: "Failed to load analytics.",
      detail: error.message,
    });
  }
}

async function getLiftAnalytics(req, res) {
  const timeframe = req.query.timeframe || "all";
  try {
    const workouts = await getStoredWorkouts(req.user._id);
    logInfo("ANALYTICS", "Generating lift analytics", {
      requestId: req.requestId,
      userId: String(req.user._id),
      lift: req.params.lift,
      timeframe,
      workoutCount: workouts.length,
    });
    const data = analyzeStrengthProgress({
      workouts,
      goals: req.user.goals,
      bodyweight: req.user.bodyweight,
    });

    const liftData = data.find((entry) => entry.lift === req.params.lift);

    if (!liftData) {
      logError("ANALYTICS", "Requested lift analytics not found", {
        requestId: req.requestId,
        lift: req.params.lift,
      });
      return res.status(404).json({ error: "Lift not found." });
    }

    const filteredSeries = filterSeriesByTimeframe(liftData.series, timeframe);

    return res.status(200).json({
      timeframe,
      data: {
        ...liftData,
        series: filteredSeries,
        totalSeriesCount: liftData.series.length,
        filteredSeriesCount: filteredSeries.length,
      },
    });
  } catch (error) {
    logError("ANALYTICS", "Failed to load lift analytics", {
      requestId: req.requestId,
      userId: String(req.user._id),
      lift: req.params.lift,
      message: error.message,
    });
    return res.status(500).json({
      error: "Failed to load lift analytics.",
      detail: error.message,
    });
  }
}

function analyzeWorkouts(req, res) {
  const { workouts, goals = req.user?.goals || {}, bodyweight = req.user?.bodyweight || 82.5 } = req.body || {};
  logInfo("ANALYTICS", "Analyzing ad-hoc workouts payload", {
    requestId: req.requestId,
    workoutCount: Array.isArray(workouts) ? workouts.length : null,
  });

  if (!Array.isArray(workouts)) {
    logError("ANALYTICS", "Ad-hoc analysis received invalid workouts payload", {
      requestId: req.requestId,
    });
    return res.status(400).json({
      error: "Invalid payload. 'workouts' must be an array.",
    });
  }

  const data = analyzeStrengthProgress({
    workouts,
    goals,
    bodyweight,
  });

  return res.status(200).json({
    bodyweight,
    goals,
    data,
  });
}

module.exports = {
  getAnalytics,
  getLiftAnalytics,
  analyzeWorkouts,
};
