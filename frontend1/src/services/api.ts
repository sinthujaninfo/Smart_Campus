import axios from 'axios';

const OAUTH_TOKEN_STORAGE_KEY = 'smart-campus-oauth-access-token';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 12000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(OAUTH_TOKEN_STORAGE_KEY);
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

export const getBookings = async (params?: Record<string, unknown>) =>
  (await api.get('/bookings', { params })).data;

export const createBooking = async (payload: unknown) =>
  (await api.post('/bookings', payload)).data;

export const approveBooking = async (id: string) =>
  (await api.patch(`/bookings/${id}/approve`)).data;

export const cancelBooking = async (id: string) =>
  (await api.patch(`/bookings/${id}/cancel`)).data;

export const requestBookingCancellation = async (id: string, reason: string) =>
  (await api.patch(`/bookings/${id}/cancel-request`, { reason })).data;

export const rejectBooking = async (id: string, reason = 'Rejected by admin') =>
  (await api.patch(`/bookings/${id}/reject`, { reason })).data;

export const getResources = async (params?: Record<string, unknown>) =>
  (await api.get('/resources', { params })).data;

export const createResource = async (payload: unknown) =>
  (await api.post('/resources', payload)).data;

export const updateResource = async (id: string, payload: unknown) =>
  (await api.put(`/resources/${id}`, payload)).data;

export const deleteResource = async (id: string) =>
  (await api.delete(`/resources/${id}`)).data;

export const getTickets = async (params?: Record<string, unknown>) =>
  (await api.get('/tickets', { params })).data;

export const createTicket = async (payload: unknown) =>
  (await api.post('/tickets', payload)).data;

export const updateTicketStatus = async (id: string, payload: unknown) =>
  (await api.patch(`/tickets/${id}/status`, payload)).data;

export const assignTicket = async (id: string, technicianUserId: string) =>
  (await api.patch(`/tickets/${id}/assign`, { technicianUserId })).data;

export const getTechnicians = async () =>
  (await api.get('/users/technicians')).data;

export const registerUser = async (payload: {
  name: string;
  email: string;
  password: string;
  role: 'student' | 'administrator' | 'technician';
  university: string;
  whatsappNumber: string;
}) => (await api.post('/users/register', payload)).data;

export const loginUser = async (payload: { email: string; password: string }) =>
  (await api.post('/users/login', payload)).data;

export const resetPasswordByPhone = async (payload: { email: string; otp: string; newPassword: string }) =>
  (await api.post('/users/password-reset', payload)).data;

export const sendPasswordResetOtp = async (payload: { email: string }) =>
  (await api.post('/users/password-reset/send-otp', payload)).data;

export const verifyPasswordResetOtp = async (payload: { email: string; otp: string }) =>
  (await api.post('/users/password-reset/verify-otp', payload)).data;

export const getPendingUsers = async () =>
  (await api.get('/users/pending')).data;

export const approveUser = async (id: string) =>
  (await api.patch(`/users/${id}/approve`)).data;

export const getAllUsers = async () =>
  (await api.get('/users')).data;

export const createUserByAdmin = async (payload: {
  name: string;
  email: string;
  password: string;
  role: 'student' | 'administrator' | 'technician';
  university: string;
  whatsappNumber: string;
}) => (await api.post('/users', payload)).data;

export const updateUserByAdmin = async (
  id: string,
  payload: {
    name: string;
    email: string;
    password: string;
    role: 'student' | 'administrator' | 'technician';
    university: string;
    whatsappNumber: string;
  }
) => (await api.put(`/users/${id}`, payload)).data;

export const suspendUserByAdmin = async (id: string) =>
  (await api.patch(`/users/${id}/suspend`)).data;

export const activateUserByAdmin = async (id: string) =>
  (await api.patch(`/users/${id}/activate`)).data;

export const deleteUserByAdmin = async (id: string) =>
  (await api.delete(`/users/${id}`)).data;

export const getNotifications = async (userId: string) =>
  (await api.get('/notifications', { params: { userId } })).data;

export const markNotificationRead = async (id: string) =>
  (await api.patch(`/notifications/${id}/read`)).data;
