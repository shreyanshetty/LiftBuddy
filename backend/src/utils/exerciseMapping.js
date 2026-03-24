const BARBELL_HEVY_EXERCISE_MAP = {
  "bench press (barbell)": "bench",
  "barbell bench press": "bench",
  "squat (barbell)": "squat",
  "barbell squat": "squat",
  "deadlift (barbell)": "deadlift",
  "barbell deadlift": "deadlift",
};

function normalizeExerciseName(exerciseName = "") {
  const cleanedName = String(exerciseName).trim().toLowerCase();
  return BARBELL_HEVY_EXERCISE_MAP[cleanedName] || null;
}

module.exports = {
  normalizeExerciseName,
};
