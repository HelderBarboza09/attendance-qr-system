import axios from 'axios';
import { getToken } from './auth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Session APIs
export const sessionAPI = {
  createSession: (classId: string) =>
    apiClient.post('/sessions', { classId }),

  getSession: (sessionId: string) =>
    apiClient.get(`/sessions/${sessionId}`),

  getQRCode: (sessionId: string) =>
    apiClient.get(`/sessions/${sessionId}/qr`),

  switchQRType: (sessionId: string, type: 'entrada' | 'saida') =>
    apiClient.put(`/sessions/${sessionId}/qr-type`, { type }),

  finalizeSession: (sessionId: string) =>
    apiClient.put(`/sessions/${sessionId}/finalize`),

  getProfessorSessions: () =>
    apiClient.get('/sessions/professor/list'),
};

// Attendance APIs
export const attendanceAPI = {
  scanQRCode: (qrData: string, location: { latitude: number; longitude: number }) =>
    apiClient.post('/attendance/scan', { qrData, location }),

  getSessionAttendance: (sessionId: string) =>
    apiClient.get(`/attendance/${sessionId}`),

  getStudentHistory: (studentId: string) =>
    apiClient.get(`/attendance/history/${studentId}`),

  exportSessionAttendance: (sessionId: string) =>
    apiClient.get(`/attendance/${sessionId}/export`, {
      responseType: 'blob',
    }),
};

// Auth APIs
export const authAPI = {
  verify: () =>
    apiClient.post('/auth/verify'),

  register: (name: string, role: 'professor' | 'student', department?: string) =>
    apiClient.post('/auth/register', { name, role, department }),

  logout: () =>
    apiClient.post('/auth/logout'),
};

export default apiClient;
