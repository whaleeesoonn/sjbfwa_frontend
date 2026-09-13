import axios from "axios";

// Read the API base URL from the frontend .env file (VITE_API_URL)
// Fallback to http://localhost:8000 if not defined.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  headers: {
    "Content-type": "application/json",
  },
});

// Attach the JWT access token (from localStorage session) to every request.
api.interceptors.request.use(
  (config) => {
    const session = JSON.parse(localStorage.getItem("sjbfwa_session") || "null");
    if (session && session.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;

