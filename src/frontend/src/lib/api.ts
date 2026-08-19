import axios, { AxiosError, AxiosInstance } from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const persisted = localStorage.getItem('praxis-auth');
  const token = persisted ? (JSON.parse(persisted).state?.token as string | undefined) : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      const persisted = localStorage.getItem('praxis-auth');
      if (persisted) {
        const state = JSON.parse(persisted).state;
        state.token = null;
        localStorage.setItem('praxis-auth', JSON.stringify({ state }));
      }
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: Record<string, string[]> }
      | undefined;

    if (data?.errors) {
      const firstKey = Object.keys(data.errors)[0];
      return data.errors[firstKey]?.[0] ?? 'Error de validación.';
    }
    if (data?.message) {
      return data.message;
    }
    if (!error.response) {
      return 'No se pudo conectar con el servidor.';
    }
  }
  return 'Ha ocurrido un error inesperado.';
}

export default api;