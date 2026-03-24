export function formatKg(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "--";
  }

  return `${Number(value).toFixed(1)} kg`;
}

export function formatWeeks(value) {
  if (value === null || value === undefined) {
    return "Unavailable";
  }

  return `${Number(value).toFixed(1)} wks`;
}

export function formatDateLabel(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
  });
}

export function formatDateWithYear(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function titleCase(value) {
  if (!value) {
    return "";
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}
