import axios from "axios";
import { useAuthStore } from "@/stores/authStore";
import { objectToFormData } from "@/utils/global.utils";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});


api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject({
        message: "Network error. Please check your connection.",
        status: 0,
      });
    }

    const { status, data } = error.response;

    // Abaikan 401 dari request sesi lama, supaya sesi yang baru login tidak ikut berakhir.
    const { token, logout } = useAuthStore.getState();
    const isCurrentSession = error.config?.headers?.Authorization === `Bearer ${token}`;

    if (status === 401 && isCurrentSession) {
      logout();
    }

    return Promise.reject({
      message: data?.message || "Something went wrong",
      status,
      errors: data?.errors || null,
    });
  }
);

/** POST sebagai multipart/form-data, untuk payload yang berisi file. */
export const postFormData = <T>(path: string, payload: Record<string, unknown>) =>
  api.post<T>(path, objectToFormData(payload), {
    headers: { "Content-Type": "multipart/form-data" },
  });
