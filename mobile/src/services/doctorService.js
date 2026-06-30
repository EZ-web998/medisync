import api from './api';

export async function getDoctors(query) {
  const params = query?.trim() ? { q: query.trim() } : {};
  const response = await api.get('/doctors', { params });
  return response.data;
}
