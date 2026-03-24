function subtractMonths(date, months) {
  const result = new Date(date);
  result.setMonth(result.getMonth() - months);
  return result;
}

function subtractYears(date, years) {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() - years);
  return result;
}

function filterSeriesByTimeframe(series = [], timeframe = "all") {
  if (!Array.isArray(series) || series.length === 0 || timeframe === "all") {
    return series;
  }

  const currentDate = new Date();
  let cutoff = null;

  if (timeframe === "1m") {
    cutoff = subtractMonths(currentDate, 1);
  } else if (timeframe === "3m") {
    cutoff = subtractMonths(currentDate, 3);
  } else if (timeframe === "6m") {
    cutoff = subtractMonths(currentDate, 6);
  } else if (timeframe === "1y") {
    cutoff = subtractYears(currentDate, 1);
  }

  if (!cutoff) {
    return series;
  }

  return series.filter((entry) => new Date(entry.date) >= cutoff);
}

module.exports = {
  filterSeriesByTimeframe,
};
