import axios from 'axios';
import { API_BASE_URL, API_TIMEOUT_MS, HTTP_UNAUTHORIZED } from '../utils/constants.js';

const apiClient = axios.create({ baseURL: API_BASE_URL, timeout: API_TIMEOUT_MS });

let authToken = null;
let unauthorizedHandler = null;

export const setAuthToken = (token) => {
  authToken = token;
};

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

apiClient.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`;
  return config;
});

apiClient.interceptors.response.use(undefined, (error) => {
  // A 401 without a token is a wrong password, not an expired session.
  const sentToken = Boolean(error.config?.headers?.Authorization);
  if (sentToken && error.response?.status === HTTP_UNAUTHORIZED) unauthorizedHandler?.();
  return Promise.reject(error);
});

export const unwrap = (response) => response.data.data;

export default apiClient;
