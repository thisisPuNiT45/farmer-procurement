const API = "http://localhost:5000";

const officerHeaders = () => ({
  "X-Officer-Key": sessionStorage.getItem("officerKey") || "",
});

async function call(path, options = {}) {
  const res = await fetch(API + path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || "Something went wrong");
  return data;
}

const json = (body) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const api = {
  // farmer
  centres: () => call("/centres"),
  recommend: (id) => call(`/recommend/${id}`),
  predict: (id) => call(`/predict-wait/${id}`),
  book: (data) => call("/book", json(data)),
  status: (token) => call(`/status/${token}`),
  notifications: (token) => call(`/notifications?token=${token}`),
  myBookings: (phone) => call(`/my-bookings/${phone}`),
  cancel: (token, phone) => call(`/cancel/${token}?phone=${phone}`, { method: "PUT" }),

  // officer
  login: (password) => call("/officer/login", json({ password })),
  bookings: () => call("/bookings", { headers: officerHeaders() }),
  stats: () => call("/stats", { headers: officerHeaders() }),
  allNotifications: () => call("/notifications", { headers: officerHeaders() }),
  updateStatus: (token, status) =>
    call(`/status/${token}/${encodeURIComponent(status)}`,
         { method: "PUT", headers: officerHeaders() }),
  toggleCentre: (id) =>
    call(`/centres/${id}/toggle`, { method: "PUT", headers: officerHeaders() }),
};