function roundTo(value, decimals = 2) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function movingAverage(values = [], windowSize = 3) {
  if (!Array.isArray(values) || windowSize <= 0) {
    return [];
  }

  return values.map((_, index) => {
    const start = Math.max(0, index - windowSize + 1);
    const sample = values.slice(start, index + 1);
    const average = sample.reduce((sum, value) => sum + value, 0) / sample.length;
    return roundTo(average);
  });
}

module.exports = {
  movingAverage,
  roundTo,
};
