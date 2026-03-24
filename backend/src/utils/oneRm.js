function calculateEpleyOneRm(weight, reps) {
  const numericWeight = Number(weight);
  const numericReps = Number(reps);

  if (!Number.isFinite(numericWeight) || !Number.isFinite(numericReps)) {
    return 0;
  }

  if (numericWeight <= 0 || numericReps <= 0) {
    return 0;
  }

  return numericWeight * (1 + numericReps / 30);
}

function getBestSetOneRm(sets = []) {
  return sets.reduce((bestOneRm, set) => {
    const currentOneRm = calculateEpleyOneRm(set.weight, set.reps);
    return currentOneRm > bestOneRm ? currentOneRm : bestOneRm;
  }, 0);
}

module.exports = {
  calculateEpleyOneRm,
  getBestSetOneRm,
};
