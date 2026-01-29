import axios from 'axios';
const API_URL = import.meta.env.VITE_API_URL as string | undefined;
function getBaseUrl() {
    if (API_URL && API_URL.trim())
        return API_URL;
    if (import.meta.env.DEV)
        return '/api';
    return '';
}
export const api = axios.create({
    baseURL: getBaseUrl(),
});
export function setAuthToken(token?: string | null) {
    if (token) {
        api.defaults.headers.common.Authorization = `Bearer ${token}`;
    }
    else {
        delete api.defaults.headers.common.Authorization;
    }
}
