const Workout = require("../models/Workout");
const { decryptValue } = require("../utils/crypto");
const { logError, logInfo } = require("../utils/logger");

const HEVY_BASE_URL = process.env.HEVY_API_BASE_URL || "https://api.hevyapp.com/v1";
const HEVY_MAX_PAGE_SIZE = 10;

async function requestHevy(path, apiKey) {
  const headerVariants = [
    { "api-key": apiKey },
    { "x-api-key": apiKey },
  ];

  let lastError = null;

  for (const authHeaders of headerVariants) {
    logInfo("HEVY", "Calling Hevy API", {
      path,
      headerStrategy: Object.keys(authHeaders)[0],
    });
    const response = await fetch(`${HEVY_BASE_URL}${path}`, {
      headers: {
        Accept: "application/json",
        ...authHeaders,
      },
    });

    if (response.ok) {
      return response.json();
    }

    lastError = new Error(`Hevy request failed with status ${response.status}`);
    logError("HEVY", "Hevy API responded with error", {
      path,
      status: response.status,
      headerStrategy: Object.keys(authHeaders)[0],
    });

    if (response.status !== 401 && response.status !== 403) {
      const message = await response.text();
      throw new Error(message || lastError.message);
    }
  }

  throw lastError || new Error("Unable to authenticate with Hevy.");
}

function getCollection(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.workouts)) {
    return payload.workouts;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  return [];
}

function getNextPageInfo(payload, currentPage, pageSize, rawCollectionLength) {
  const totalPages =
    Number(payload?.page_count) ||
    Number(payload?.total_pages) ||
    Number(payload?.pagination?.total_pages) ||
    0;

  if (totalPages > 0) {
    return currentPage < totalPages;
  }

  if (payload?.next_page) {
    return true;
  }

  return rawCollectionLength === pageSize;
}

function parseWeight(set) {
  const directWeight = Number(set?.weight_kg ?? set?.weight ?? set?.kg);
  if (Number.isFinite(directWeight)) {
    return directWeight;
  }

  const nestedWeight = Number(set?.weight?.kg ?? set?.weight?.value);
  return Number.isFinite(nestedWeight) ? nestedWeight : 0;
}

function parseReps(set) {
  const reps = Number(set?.reps ?? set?.rep_count ?? set?.repetitions);
  return Number.isFinite(reps) ? reps : 0;
}

function normalizeHevyWorkouts(payload) {
  return getCollection(payload)
    .map((workout) => ({
      hevyWorkoutId: String(workout.id || workout.workout_id || workout.uuid || ""),
      title: workout.title || workout.name || "",
      date: new Date(
        workout.start_time ||
          workout.started_at ||
          workout.date ||
          workout.created_at ||
          Date.now()
      ),
      exercises: (workout.exercises || workout.exercise_entries || [])
        .map((exercise) => ({
          name: exercise.title || exercise.name || exercise.exercise_title || "",
          sets: (exercise.sets || exercise.exercise_sets || [])
            .map((set) => ({
              weight: parseWeight(set),
              reps: parseReps(set),
            }))
            .filter((set) => set.weight > 0 && set.reps > 0),
        }))
        .filter((exercise) => exercise.name && exercise.sets.length > 0),
    }))
    .filter((workout) => workout.hevyWorkoutId);
}

async function validateHevyApiKey(apiKey) {
  logInfo("HEVY", "Validating Hevy API key");
  const payload = await requestHevy("/workouts?page=1&pageSize=10", apiKey);
  return getCollection(payload);
}

async function syncHevyWorkoutsForUser(user, options = {}) {
  const requestedPageSize = Number(options.pageSize) || HEVY_MAX_PAGE_SIZE;
  const pageSize = Math.min(requestedPageSize, HEVY_MAX_PAGE_SIZE);
  const maxPages =
    Number.isFinite(Number(options.maxPages)) && Number(options.maxPages) > 0
      ? Number(options.maxPages)
      : Number(process.env.HEVY_SYNC_MAX_PAGES) > 0
        ? Number(process.env.HEVY_SYNC_MAX_PAGES)
        : 1000;
  const apiKey = decryptValue(user.hevyApiKeyEncrypted);
  const syncedWorkouts = [];
  let totalRawFetched = 0;
  logInfo("HEVY", "Starting user workout sync", {
    userId: String(user._id),
    pageSize,
    requestedPageSize,
    maxPages,
  });

  for (let page = 1; page <= maxPages; page += 1) {
    const payload = await requestHevy(`/workouts?page=${page}&pageSize=${pageSize}`, apiKey);
    const rawWorkouts = getCollection(payload);
    const normalizedWorkouts = normalizeHevyWorkouts(payload);
    totalRawFetched += rawWorkouts.length;
    logInfo("HEVY", "Fetched Hevy workouts page", {
      userId: String(user._id),
      page,
      rawCount: rawWorkouts.length,
      normalizedCount: normalizedWorkouts.length,
      totalRawFetchedSoFar: totalRawFetched,
      totalNormalizedFetchedSoFar: syncedWorkouts.length + normalizedWorkouts.length,
    });

    if (rawWorkouts.length === 0) {
      break;
    }

    syncedWorkouts.push(...normalizedWorkouts);

    if (!getNextPageInfo(payload, page, pageSize, rawWorkouts.length)) {
      break;
    }
  }

  if (syncedWorkouts.length > 0) {
    logInfo("HEVY", "Persisting synced workouts", {
      userId: String(user._id),
      totalRawWorkoutsFetched: totalRawFetched,
      totalNormalizedWorkoutsPersisted: syncedWorkouts.length,
    });
    await Workout.bulkWrite(
      syncedWorkouts.map((workout) => ({
        updateOne: {
          filter: {
            user: user._id,
            hevyWorkoutId: workout.hevyWorkoutId,
          },
          update: {
            $set: {
              user: user._id,
              hevyWorkoutId: workout.hevyWorkoutId,
              title: workout.title,
              date: workout.date,
              exercises: workout.exercises,
            },
          },
          upsert: true,
        },
      }))
    );
  }

  user.lastSyncedAt = new Date();
  await user.save();
  logInfo("HEVY", "Workout sync completed", {
    userId: String(user._id),
    pageSize,
    maxPagesAttempted: maxPages,
    totalRawFetched,
    syncedCount: syncedWorkouts.length,
  });

  return {
    totalRawFetched,
    syncedCount: syncedWorkouts.length,
  };
}

module.exports = {
  validateHevyApiKey,
  syncHevyWorkoutsForUser,
};
