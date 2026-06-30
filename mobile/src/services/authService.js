import api from './api';

export async function loginRequest(email, password) {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
}

export async function registerRequest({ firstName, lastName, email, phone, socialSecurityNumber, password }) {
  const response = await api.post('/auth/register', {
    firstName,
    lastName,
    email,
    phone,
    socialSecurityNumber,
    password,
    role: 'PATIENT',
  });
  return response.data;
}

export async function googleLoginRequest(credential) {
  const response = await api.post('/auth/google', { credential });
  return response.data;
}
