import axios from "axios";

const BASE = import.meta.env.VITE_API;

export function getUser() {
  const u = localStorage.getItem("user");
  return u ? JSON.parse(u) : null;
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/";
}

const api = axios.create({ baseURL: BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers["Authorization"] = `Bearer ${token}`;
  return config;
});

export const loginUser            = (data)         => api.post("/users/login", data);
export const signupUser           = (data)         => api.post("/users/signup", data);
export const convertUnit          = (params)       => api.get("/api/convert", { params });
export const getConvertHistory    = (userId)       => api.get(`/api/convert/history/${userId}/filter`);
export const getConvertFiltered   = (userId, type) => api.get(`/api/convert/history/${userId}/filter`, { params: { unitType: type } });
export const compareUnits         = (data)         => api.post("/api/compare", data);
export const saveMeasurement      = (data)         => api.post("/api/measurements", data);
export const getMeasurementHistory = (userId)      => api.get(`/api/measurements/history/${userId}`);
