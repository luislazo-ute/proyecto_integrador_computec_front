import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL as string | undefined;

function getBaseUrl() {
  // Si el usuario define explícitamente la URL del backend, úsala.
  if (API_URL && API_URL.trim()) return API_URL;

  // En desarrollo, mejor evitar CORS usando el proxy de Vite.
  if (import.meta.env.DEV) return '/api';

  // En producción, por defecto usa mismo origen (útil si hay reverse proxy).
  return '';
}

export const api = axios.create({
  baseURL: getBaseUrl(),
});

// ✅ Esto es lo que AuthContext necesita
export function setAuthToken(token?: string | null) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}
