import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:8000",
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("pa_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const register = (data) => API.post("/register", data);
export const login = (data) => API.post("/login", data);
export const getProblems = () => API.get("/problems");
export const getProblem = (id) => API.get(`/problems/${id}`);
export const submitPrompt = (data) => API.post("/submit", data);
export const getLeaderboard = (id) => API.get(`/leaderboard/${id}`);
export const getProfile = (username) => API.get(`/profile/${username}`);

export default API;
