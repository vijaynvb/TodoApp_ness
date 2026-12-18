import apiClient, { unwrap } from './apiClient.js';

const taskUrl = (id) => `/tasks/${encodeURIComponent(id)}`;

export const listTasks = (params) => apiClient.get('/tasks', { params }).then(unwrap);
export const getTask = (id) => apiClient.get(taskUrl(id)).then(unwrap);
export const createTask = (task) => apiClient.post('/tasks', task).then(unwrap);
export const updateTask = (id, changes) => apiClient.patch(taskUrl(id), changes).then(unwrap);
export const deleteTask = (id) => apiClient.delete(taskUrl(id)).then(unwrap);
export const reopenTask = (id) => apiClient.post(`${taskUrl(id)}/reopen`).then(unwrap);
