import api from './api';

export async function getMyAppointments() {
  const response = await api.get('/appointments/me');
  return response.data;
}

export async function createAppointment({ doctorId, startsAt, durationMinutes, reason, bookedForName, relation }) {
  const response = await api.post('/appointments', {
    doctorId,
    startsAt,
    durationMinutes,
    reason,
    bookedForName,
    relation,
  });
  return response.data;
}

export async function getAvailability(doctorId, date) {
  const response = await api.get('/appointments/availability', {
    params: { doctorId, date },
  });
  return response.data;
}

export async function cancelAppointment(id) {
  const response = await api.patch(`/appointments/${id}/cancel`);
  return response.data;
}
