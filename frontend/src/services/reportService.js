import apiClient, { unwrap } from './apiClient.js';

export const getSummary = () => apiClient.get('/reports/summary').then(unwrap);
export const getOverdue = () => apiClient.get('/reports/overdue').then(unwrap);
