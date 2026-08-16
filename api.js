const API_BASE = (() => {
  const fromEnv = import.meta.env.VITE_API_BASE_URL?.trim();
  if (fromEnv) return fromEnv;
  return import.meta.env.DEV ? "/api" : "http://localhost:4000";
})();

const connectionHint =
  "Start the API server: open a terminal, cd backend, then npm run start (runs on port 4000).";

async function apiRequest(path, options = {}) {
  const url = `${API_BASE}${path}`;
  let res;
  try {
    res = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (err) {
    const isNetwork = err?.name === "TypeError" && /failed|network|load/i.test(String(err?.message));
    if (isNetwork) {
      throw new Error(
        `Cannot reach the backend at ${url}. ${connectionHint} If the port differs, set VITE_API_BASE_URL in frontend/.env.`
      );
    }
    throw err;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const flat = data?.error;
    let message = "Request failed";
    if (typeof flat === "string") message = flat;
    else if (flat?.message) message = flat.message;
    else if (Array.isArray(flat?.formErrors) && flat.formErrors[0]) message = flat.formErrors[0];
    else if (flat?.fieldErrors && typeof flat.fieldErrors === "object") {
      const first = Object.values(flat.fieldErrors).flat()[0];
      if (first) message = first;
    }
    throw new Error(message);
  }
  return data;
}

export const api = {
  signup: (payload) => apiRequest("/auth/signup", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) => apiRequest("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  sendOtp: (payload) => apiRequest("/auth/send-otp", { method: "POST", body: JSON.stringify(payload) }),
  verifyOtp: (payload) => apiRequest("/auth/verify-otp", { method: "POST", body: JSON.stringify(payload) }),
  resetPassword: (payload) =>
    apiRequest("/auth/reset-password", { method: "POST", body: JSON.stringify(payload) }),

  validatePincode: (code) =>
    apiRequest(`/util/validate-pincode/${encodeURIComponent(code)}`, { method: "GET" }),

  getAddresses: (email) => apiRequest(`/users/${encodeURIComponent(email)}/addresses`),
  addAddress: (email, payload) =>
    apiRequest(`/users/${encodeURIComponent(email)}/addresses`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteAddress: (email, id) =>
    apiRequest(`/users/${encodeURIComponent(email)}/addresses/${id}`, { method: "DELETE" }),

  getOrders: (email) => apiRequest(`/users/${encodeURIComponent(email)}/orders`),
  trackOrder: (id) => apiRequest(`/orders/${encodeURIComponent(id)}/track`, { method: "GET" }),
  createOrder: (payload) => apiRequest("/orders", { method: "POST", body: JSON.stringify(payload) }),
  getProducts: () => apiRequest("/products", { method: "GET" }),
  getProduct: (id) => apiRequest(`/products/${encodeURIComponent(id)}`, { method: "GET" }),

  getRazorpayConfig: () => apiRequest("/payments/razorpay/config", { method: "GET" }),
  createRazorpayOrder: (payload) =>
    apiRequest("/payments/razorpay/create-order", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  verifyRazorpayPayment: (payload) =>
    apiRequest("/payments/razorpay/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateOrderStatus: (id, status) =>
    apiRequest(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  getWallet: (email) => apiRequest(`/users/${encodeURIComponent(email)}/wallet`),
  addWallet: (userEmail, amount) =>
    apiRequest("/wallet/add", {
      method: "POST",
      body: JSON.stringify({ userEmail, amount }),
    }),

  createSupportTicket: (payload) =>
    apiRequest("/support/tickets", { method: "POST", body: JSON.stringify(payload) }),

  // ----- Admin dashboard -----
  adminLogin: (payload) =>
    apiRequest("/admin/login", { method: "POST", body: JSON.stringify(payload) }),
  adminGetOrders: (token) =>
    apiRequest("/admin/orders", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    }),
  adminGetDetails: (token) =>
    apiRequest("/admin/details", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    }),
  adminUpdateOrderStatus: (token, id, status) =>
    apiRequest(`/admin/orders/${id}/status`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    }),
  adminGetProducts: (token) =>
    apiRequest("/products", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    }),
  adminCreateProduct: (token, payload) =>
    apiRequest("/admin/products", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  adminUpdateProduct: (token, id, payload) =>
    apiRequest(`/admin/products/${id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  adminDeleteProduct: (token, id) =>
    apiRequest(`/admin/products/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }),
};

