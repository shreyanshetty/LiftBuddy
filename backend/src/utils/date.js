const MS_PER_DAY = 24 * 60 * 60 * 1000;

function getDaysBetween(start, end) {
  const startDate = new Date(start);
  const endDate = new Date(end);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return 0;
  }

  return Math.max(0, (endDate - startDate) / MS_PER_DAY);
}

function getWeeksBetween(start, end) {
  return getDaysBetween(start, end) / 7;
}

module.exports = {
  getDaysBetween,
  getWeeksBetween,
};
