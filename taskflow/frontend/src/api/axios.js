// Axios instance with base URL pre-configured
// All API calls in the app use this instance
import axios from "axios";

const api = axios.create({
  // In development, Vite proxy forwards /api to localhost:5000
  // In production, set VITE_API_URL to your Railway backend URL
  baseURL: import.meta.env.VITE_API_URL || "",
});

// Automatically attach the JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors globally (token expired, etc.)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stale auth data and redirect to login
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
