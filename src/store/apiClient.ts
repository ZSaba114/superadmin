import axios from "axios";
import { refreshAccessToken } from "./authRequests";

let isRefreshing = false;
let failedQueue: Array<{ resolve: Function; reject: Function }> = [];

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const processQueue = (error: unknown) => {
  failedQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(null),
  );
  failedQueue = [];
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // ← this sends httpOnly cookies automatically
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const skipRefreshUrls = ["/check-auth", "/refresh-token", "/login"];
    if (skipRefreshUrls.some((url) => originalRequest.url?.includes(url))) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => apiClient(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await refreshAccessToken(); // backend sets new cookie itself
        processQueue(null);
        return apiClient(originalRequest);
      } catch (err) {
        processQueue(err);
        window.location.href = `${import.meta.env.VITE_BASE_PATH || ""}/auth/sign-in`;
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;
