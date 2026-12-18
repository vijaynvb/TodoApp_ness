import apiClient, { unwrap } from './apiClient.js';

export const login = (credentials) => apiClient.post('/auth/login', credentials).then(unwrap);
