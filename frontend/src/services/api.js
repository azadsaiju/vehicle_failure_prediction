import axios from "axios";

const API_BASE_URL =import.meta.env.VITE_API_URL ||"http://127.0.0.1:8001";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
});

export async function getAnalytics() {
  const { data } = await api.get("/analytics");
  return data;
}

export async function getHistory(params = {}) {
  const { data } = await api.get("/history", { params });
  return data;
}

export async function getModelInfo() {
  const { data } = await api.get("/model-info");
  return data;
}

export async function predictVehicle(payload) {
  const { data } = await api.post("/predict", payload);
  return data;
}

