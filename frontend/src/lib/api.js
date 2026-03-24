const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

async function apiFetch(path, { method = "GET", token, body } = {}) {
  const url = `${API_BASE_URL}${path}`;
  console.log("[API] Request starting", {
    method,
    url,
    hasToken: Boolean(token),
    body,
  });

  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    const payload = await response.json().catch(() => ({}));
    console.log("[API] Response received", {
      method,
      url,
      status: response.status,
      payload,
    });

    if (!response.ok) {
      throw new Error(payload.error || "Request failed.");
    }

    return payload;
  } catch (error) {
    console.error("[API] Request failed", {
      method,
      url,
      message: error.message,
    });
    throw error;
  }
}

export function linkHevyAccount(payload) {
  return apiFetch("/api/auth/hevy-link", {
    method: "POST",
    body: payload,
  });
}

export function fetchCurrentUser(token) {
  return apiFetch("/api/auth/me", { token });
}

export function fetchAnalytics(token) {
  return apiFetch("/api/analytics", { token });
}

export function fetchLiftAnalytics(token, lift, timeframe) {
  return apiFetch(`/api/analytics/${lift}?timeframe=${timeframe}`, { token });
}

export function updatePreferences(token, payload) {
  return apiFetch("/api/profile/preferences", {
    method: "PATCH",
    token,
    body: payload,
  });
}

export function syncHevyData(token) {
  return apiFetch("/api/auth/sync", {
    method: "POST",
    token,
  });
}
