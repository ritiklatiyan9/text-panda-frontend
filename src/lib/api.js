// Fetch wrapper. Attaches the JWT (dashboard session) automatically and
// normalizes errors into thrown Error(message).
const BASE =
  import.meta.env.VITE_API_BASE ||
  (import.meta.env.PROD ? "https://text-panda-backend.onrender.com/api" : "/api");

let authToken = localStorage.getItem("token") || null;

export function setToken(token) {
  authToken = token;
  if (token) localStorage.setItem("token", token);
  else localStorage.removeItem("token");
}

export function getToken() {
  return authToken;
}

async function request(path, { method = "GET", body, headers = {}, auth = true } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(auth && authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* no body */
  }
  if (!res.ok) {
    const message =
      data?.error || data?.message || data?.details?.[0]?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  // auth
  health: () => request("/health", { auth: false }),
  publicPlans: () => request("/auth/plans", { auth: false }),
  login: (email, password) => request("/auth/login", { method: "POST", body: { email, password }, auth: false }),
  register: (payload) => request("/auth/register", { method: "POST", body: payload, auth: false }),
  me: () => request("/auth/me"),

  // client portal
  client: {
    overview: () => request("/client/overview"),
    keys: () => request("/client/api-keys"),
    createKey: (name) => request("/client/api-keys", { method: "POST", body: { name } }),
    revokeKey: (id) => request(`/client/api-keys/${id}`, { method: "DELETE" }),
    sims: () => request("/client/sims"),
    messages: (qs = "") => request(`/client/messages${qs}`),
    usage: () => request("/client/usage"),
    plans: () => request("/client/plans"),
    requestPlan: (planSlug) => request("/client/billing/request", { method: "POST", body: { planSlug } }),
    transactions: (qs = "") => request(`/client/transactions${qs}`),
    updateProfile: (body) => request("/client/profile", { method: "PATCH", body }),
    testSms: (phoneNumbers, message) => request("/client/test/sms", { method: "POST", body: { phoneNumbers, message } }),
    testOtpSend: (phoneNumber) => request("/client/test/otp/send", { method: "POST", body: { phoneNumber } }),
    testOtpVerify: (phoneNumber, code) => request("/client/test/otp/verify", { method: "POST", body: { phoneNumber, code } }),

    // WhatsApp config
    updateWhatsapp: (body) => request("/client/whatsapp", { method: "PATCH", body }),

    // Contact lists
    lists: () => request("/client/lists"),
    createList: (name, contacts) => request("/client/lists", { method: "POST", body: { name, contacts } }),
    listContacts: (id) => request(`/client/lists/${id}/contacts`),
    deleteList: (id) => request(`/client/lists/${id}`, { method: "DELETE" }),

    // Campaigns
    campaigns: (qs = "") => request(`/client/campaigns${qs}`),
    campaign: (id) => request(`/client/campaigns/${id}`),
    createCampaign: (body) => request("/client/campaigns", { method: "POST", body }),
    campaignControl: (id, action) => request(`/client/campaigns/${id}/${action}`, { method: "POST" }),

    // Hardware (BYOD)
    hardware: () => request("/client/hardware"),
    requestHardware: (body) => request("/client/hardware", { method: "POST", body }),

    // WhatsApp templates
    waCatalog: () => request("/client/wa-templates/catalog"),
    waTemplates: () => request("/client/wa-templates"),
    addWaTemplate: (body) => request("/client/wa-templates", { method: "POST", body }),
    setWaTemplateStatus: (id, status) => request(`/client/wa-templates/${id}`, { method: "PATCH", body: { status } }),
    deleteWaTemplate: (id) => request(`/client/wa-templates/${id}`, { method: "DELETE" }),
  },

  // admin console
  admin: {
    overview: () => request("/admin/overview"),
    clients: (qs = "") => request(`/admin/clients${qs}`),
    client: (id) => request(`/admin/clients/${id}`),
    clientUsage: (id) => request(`/admin/clients/${id}/usage`),
    transactions: (qs = "") => request(`/admin/transactions${qs}`),
    approveTxn: (id) => request(`/admin/transactions/${id}/approve`, { method: "POST" }),
    rejectTxn: (id) => request(`/admin/transactions/${id}/reject`, { method: "POST" }),
    updateClient: (id, body) => request(`/admin/clients/${id}`, { method: "PATCH", body }),
    devices: () => request("/admin/devices"),
    createDevice: (body) => request("/admin/devices", { method: "POST", body }),
    updateDevice: (id, body) => request(`/admin/devices/${id}`, { method: "PATCH", body }),
    deleteDevice: (id) => request(`/admin/devices/${id}`, { method: "DELETE" }),
    sims: (qs = "") => request(`/admin/sims${qs}`),
    createSim: (body) => request("/admin/sims", { method: "POST", body }),
    assignSim: (id, tenantId) => request(`/admin/sims/${id}/assign`, { method: "POST", body: { tenantId } }),
    updateSim: (id, body) => request(`/admin/sims/${id}`, { method: "PATCH", body }),
    deleteSim: (id) => request(`/admin/sims/${id}`, { method: "DELETE" }),
    plans: () => request("/admin/plans"),
    messages: (qs = "") => request(`/admin/messages${qs}`),
    hardware: (qs = "") => request(`/admin/hardware${qs}`),
    approveHardware: (id) => request(`/admin/hardware/${id}/approve`, { method: "POST" }),
    rejectHardware: (id, reason) => request(`/admin/hardware/${id}/reject`, { method: "POST", body: { reason } }),
  },
};
