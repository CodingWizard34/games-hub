/**
 * api.js - Centralized Axios instance and API call helpers.
 * All backend communication goes through this module.
 */

import axios from "axios";

const BASE_URL = "http://localhost:8000";

// Create an Axios instance with defaults
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global error normalization
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      "Something went wrong";
    return Promise.reject(new Error(message));
  }
);


// ─── Auth ─────────────────────────────────────────────────────────────────────

export const register = (name, email, password) =>
  api.post("/auth/register", { name, email, password });

export const login = (email, password) =>
  api.post("/auth/login", { email, password });


// ─── Games ────────────────────────────────────────────────────────────────────

// List all games
export const fetchGames = (params = {}) =>
  api.get("/games/", { params });

// Get single game
export const fetchGame = (id) =>
  api.get(`/games/${id}/`);

// ─── Ratings & Reviews ────────────────────────────────────────────────────────

export const submitRating = (game_id, rating) =>
  api.post("/rate/", { game_id, rating });

export const submitReview = (game_id, comment) =>
  api.post("/rate/review", { game_id, comment });


// ─── Recommendations ─────────────────────────────────────────────────────────

export const fetchRecommendations = (user_id) =>
  api.get(`/recommend/${user_id}`);

export const fetchMyRatedGames = () =>
  api.get("/recommend/me/rated");

export default api;
