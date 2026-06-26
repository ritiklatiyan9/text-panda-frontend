// Thin API client. All calls go through the Vite proxy to the backend (/api).
const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    const message = data?.message || data?.error || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  health: () => request("/health"),
  sendOtp: (phoneNumber) =>
    request("/otp/send", { method: "POST", body: JSON.stringify({ phoneNumber }) }),
  verifyOtp: (phoneNumber, code) =>
    request("/otp/verify", { method: "POST", body: JSON.stringify({ phoneNumber, code }) }),
  sendSms: (phoneNumbers, message) =>
    request("/sms/send", { method: "POST", body: JSON.stringify({ phoneNumbers, message }) }),
  smsStatus: (id) => request(`/sms/status/${encodeURIComponent(id)}`),
  history: () => request("/sms/history"),
};
