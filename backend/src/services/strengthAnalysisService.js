const { normalizeExerciseName } = require("../utils/exerciseMapping");
const { getBestSetOneRm } = require("../utils/oneRm");
const { movingAverage, roundTo } = require("../utils/smoothing");
const { getDaysBetween, getWeeksBetween } = require("../utils/date");
const { getRecommendation } = require("./recommendationService");

const SUPPORTED_LIFTS = ["bench", "squat", "deadlift"];
const INACTIVE_THRESHOLD_DAYS = 56;
const ETA_LOOKBACK_DAYS = 84;

function sortByDateAsc(left, right) {
  return new Date(left.date) - new Date(right.date);
}

function extractLiftSeries(workouts = []) {
  const seriesByLift = {
    bench: [],
    squat: [],
    deadlift: [],
  };

  workouts
    .filter((workout) => workout && workout.date && Array.isArray(workout.exercises))
    .sort(sortByDateAsc)
    .forEach((workout) => {
      const bestLiftResultsForWorkout = {
        bench: 0,
        squat: 0,
        deadlift: 0,
      };

      workout.exercises.forEach((exercise) => {
        const lift = normalizeExerciseName(exercise?.name || exercise?.title || exercise?.exerciseName);

        if (!lift) {
          return;
        }

        const bestOneRm = getBestSetOneRm(Array.isArray(exercise.sets) ? exercise.sets : []);

        if (bestOneRm > bestLiftResultsForWorkout[lift]) {
          bestLiftResultsForWorkout[lift] = bestOneRm;
        }
      });

      SUPPORTED_LIFTS.forEach((lift) => {
        if (bestLiftResultsForWorkout[lift] > 0) {
          seriesByLift[lift].push({
            date: workout.date,
            oneRm: roundTo(bestLiftResultsForWorkout[lift]),
          });
        }
      });
    });

  return seriesByLift;
}

function smoothSeries(entries = []) {
  const smoothedValues = movingAverage(entries.map((entry) => entry.oneRm), 3);

  return entries.map((entry, index) => ({
    ...entry,
    smoothedOneRm: smoothedValues[index],
  }));
}

function calculateProgressionRate(entries = []) {
  if (entries.length < 2) {
    return 0;
  }

  const totalWeeks = getWeeksBetween(entries[0].date, entries[entries.length - 1].date);

  if (totalWeeks <= 0) {
    return 0;
  }

  return roundTo((entries[entries.length - 1].smoothedOneRm - entries[0].smoothedOneRm) / totalWeeks);
}

function getRecentEntries(entries = [], lookbackDays = ETA_LOOKBACK_DAYS) {
  if (!Array.isArray(entries) || entries.length === 0) {
    return [];
  }

  const currentDate = new Date();
  const recentEntries = entries.filter(
    (entry) => getDaysBetween(entry.date, currentDate) <= lookbackDays
  );

  if (recentEntries.length >= 2) {
    return recentEntries;
  }

  return entries.slice(-Math.min(entries.length, 4));
}

function hasPlateau(entries = []) {
  if (entries.length < 2) {
    return false;
  }

  const last = entries[entries.length - 1];
  const recentStableEntries = [];

  for (let index = entries.length - 2; index >= 0; index -= 1) {
    const current = entries[index];
    const daysDiff = getDaysBetween(current.date, last.date);

    if (daysDiff > 21) {
      break;
    }

    recentStableEntries.push(current);
  }

  if (recentStableEntries.length === 0) {
    return false;
  }

  const highestRecent = Math.max(...recentStableEntries.map((entry) => entry.smoothedOneRm));
  const plateauSpanDays = getDaysBetween(recentStableEntries[recentStableEntries.length - 1].date, last.date);

  return last.smoothedOneRm - highestRecent <= 1 && plateauSpanDays >= 14;
}

function detectTrainingState(entries = []) {
  if (entries.length < 2) {
    return "progressing";
  }

  const lastEntry = entries[entries.length - 1];
  const daysSinceLastWorkout = getDaysBetween(lastEntry.date, new Date());

  if (daysSinceLastWorkout > INACTIVE_THRESHOLD_DAYS) {
    return "inactive";
  }

  const recentEntries = getRecentEntries(entries);
  const trendEntries = recentEntries.length >= 2 ? recentEntries : entries;
  const last = trendEntries[trendEntries.length - 1].smoothedOneRm;
  const previous = trendEntries[trendEntries.length - 2].smoothedOneRm;
  const delta = roundTo(last - previous);
  const recentProgressionRate = calculateProgressionRate(trendEntries);

  if (delta < -1 || recentProgressionRate < -0.1) {
    return "fatigue";
  }

  if (hasPlateau(trendEntries) || Math.abs(recentProgressionRate) <= 0.1) {
    return "plateau";
  }

  return delta > 0 && recentProgressionRate > 0.1 ? "progressing" : "plateau";
}

function getRelativeStrengthTarget(lift) {
  const targets = {
    bench: 1.1,
    squat: 1.5,
    deadlift: 1.75,
  };

  return targets[lift] || 1;
}

function evaluatePrReadiness(lift, entries = [], state, bodyweight, goal) {
  if (entries.length === 0) {
    return {
      status: "not_ready",
      message: "Not enough recent performance data to assess a PR attempt.",
    };
  }

  if (state === "inactive") {
    return {
      status: "not_ready",
      message: "This lift has not been trained recently enough for a confident PR attempt. Rebuild recent exposure first.",
    };
  }

  const lastEntry = entries[entries.length - 1];
  const estimatedMax = lastEntry.smoothedOneRm;
  const recentPerformanceRatio = estimatedMax > 0 ? lastEntry.oneRm / estimatedMax : 0;
  const numericBodyweight = Number(bodyweight);
  const relativeStrengthRatio =
    Number.isFinite(numericBodyweight) && numericBodyweight > 0
      ? estimatedMax / numericBodyweight
      : null;
  const positiveTrend = state === "progressing";
  const nearMaxPerformance = recentPerformanceRatio >= 0.9;
  const relativeStrengthSupport =
    relativeStrengthRatio === null ||
    relativeStrengthRatio >= getRelativeStrengthTarget(lift) * 0.9;

  if (nearMaxPerformance && positiveTrend && relativeStrengthSupport) {
    return {
      status: "ready",
      message:
        "Recent performance is near estimated max, the trend is positive, and bodyweight-adjusted strength supports a PR attempt.",
    };
  }

  const goalMessage =
    Number.isFinite(Number(goal)) && Number(goal) > estimatedMax
      ? ` Build closer to ${roundTo(Number(goal))} kg before testing.`
      : "";
  const relativeMessage =
    relativeStrengthRatio !== null
      ? ` Current relative strength is ${roundTo(relativeStrengthRatio)}x bodyweight.`
      : "";

  return {
    status: "not_ready",
    message:
      "Recent performance, trend, or bodyweight-adjusted strength does not yet support a confident PR attempt." +
      relativeMessage +
      goalMessage,
  };
}

function estimateWeeksToGoal(currentOneRm, goal, progressionRate, state) {
  const numericGoal = Number(goal);

  if (!Number.isFinite(numericGoal) || numericGoal <= 0) {
    return null;
  }

  if (numericGoal <= currentOneRm) {
    return 0;
  }

  if (state === "inactive") {
    return null;
  }

  if (progressionRate <= 0) {
    return null;
  }

  return roundTo((numericGoal - currentOneRm) / progressionRate);
}

function buildInsights(entries = [], progressionRate) {
  if (entries.length === 0) {
    return {
      lastWorkoutDate: null,
      recentChangeKg: 0,
      recentRawChangeKg: 0,
      daysSinceLastWorkout: null,
      progressionRateKgPerWeek: progressionRate,
    };
  }

  const lastEntry = entries[entries.length - 1];
  const previousEntry = entries[entries.length - 2];

  return {
    lastWorkoutDate: lastEntry.date,
    recentChangeKg: previousEntry ? roundTo(lastEntry.smoothedOneRm - previousEntry.smoothedOneRm) : 0,
    recentRawChangeKg: previousEntry ? roundTo(lastEntry.oneRm - previousEntry.oneRm) : 0,
    daysSinceLastWorkout: roundTo(getDaysBetween(lastEntry.date, new Date())),
    progressionRateKgPerWeek: progressionRate,
  };
}

function analyzeLift(lift, entries = [], goal, bodyweight) {
  const smoothedEntries = smoothSeries(entries);
  const latestEntry = smoothedEntries.length > 0 ? smoothedEntries[smoothedEntries.length - 1] : null;
  const currentOneRm = latestEntry ? latestEntry.oneRm : 0;
  const currentSmoothedOneRm = latestEntry ? latestEntry.smoothedOneRm : 0;
  const progressionRate = calculateProgressionRate(smoothedEntries);
  const recentProgressionRate = calculateProgressionRate(getRecentEntries(smoothedEntries));
  const state = detectTrainingState(smoothedEntries);

  return {
    lift,
    current1RM: roundTo(currentOneRm),
    currentSmoothed1RM: roundTo(currentSmoothedOneRm),
    goal: Number.isFinite(Number(goal)) ? Number(goal) : 0,
    estimatedWeeks: estimateWeeksToGoal(currentSmoothedOneRm, goal, recentProgressionRate, state),
    state,
    recommendation: getRecommendation(state),
    prAttempt: evaluatePrReadiness(lift, smoothedEntries, state, bodyweight, goal),
    progressionRateKgPerWeek: recentProgressionRate,
    allTimeProgressionRateKgPerWeek: progressionRate,
    recentProgressionRateKgPerWeek: recentProgressionRate,
    insights: buildInsights(smoothedEntries, progressionRate),
    series: smoothedEntries,
  };
}

function analyzeStrengthProgress({ workouts = [], goals = {}, bodyweight } = {}) {
  const seriesByLift = extractLiftSeries(workouts);

  return SUPPORTED_LIFTS.map((lift) =>
    analyzeLift(lift, seriesByLift[lift], goals[lift], bodyweight)
  );
}

module.exports = {
  analyzeStrengthProgress,
};
