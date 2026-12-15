import { request, toQuery } from './http.js';

export const authApi = {
  login: (username, password) => request('/auth/login', { method: 'POST', body: { username, password } }),
};

export const activityApi = {
  list: (filters) => request(`/activities${toQuery(filters)}`),
  create: (payload) => request('/activities', { method: 'POST', body: payload }),
  updateStatus: (id, status) => request(`/activities/${id}`, { method: 'PATCH', body: { status } }),
};

export const entityApi = {
  list: (params) => request(`/entities${toQuery(params)}`),
  create: (payload) => request('/entities', { method: 'POST', body: payload }),
};
