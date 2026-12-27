import axios from "axios";
import { STORAGE_KEY } from "../constants";

const BASE_URL =
  import.meta.env.VITE_BASE_URL ||
  "https://realforeignexchange-4.onrender.com/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// REQUEST INTERCEPTORS
// To add token to the headers instead of manually

api.interceptors.request.use(
  (config) => {
    const userStr = localStorage.getItem(STORAGE_KEY);
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user?.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch (error) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    if (import.meta.env.DEV) {
      console.log("➡️ Request:", config.method?.toUpperCase(), config.url);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// RESPONSE INTERCEPTORS

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const isAuthRequest = ["/login", "/register"].some((path) =>
      error.config?.url?.includes(path),
    );

    const hadToken = !!localStorage.getItem(STORAGE_KEY);

    if (error.response?.status === 401 && !isAuthRequest && hadToken) {
      window.dispatchEvent(new Event("auth:expired"));
    }

    if (error.code === "ECONNABORTED") {
      error.message = "The server took too long to respond. Please try again.";
    }

    return Promise.reject(error);
  },
);

export default api;
