import axios from 'axios';

const VULNERABLE_URL = 'http://localhost:3001';
const SECURE_URL = 'http://localhost:3002';

function getBackendMode() {
  return localStorage.getItem('backendMode') || 'vulnerable';
}

export function setBackendMode(mode) {
  localStorage.setItem('backendMode', mode);
}

export function getBaseURL() {
  const mode = getBackendMode();
  return mode === 'secure' ? SECURE_URL : VULNERABLE_URL;
}

export function getBaseURLForMode(mode) {
  return mode === 'secure' ? SECURE_URL : VULNERABLE_URL;
}

function apiClient() {
  const sessionUser = JSON.parse(localStorage.getItem('sessionUser') || 'null');

  return axios.create({
    baseURL: getBaseURL(),
    headers: {
      'Content-Type': 'application/json',
      'x-user-role': sessionUser?.role || ''
    }
  });
}

export async function registerUser(payload) {
  return apiClient().post('/register', payload);
}

export async function loginAdmin(payload) {
  return apiClient().post('/login/admin', payload);
}

export async function loginStaff(payload) {
  return apiClient().post('/login/staff', payload);
}

export async function fetchUsers() {
  return apiClient().get('/users');
}

export async function fetchLogs() {
  return apiClient().get('/logs');
}

export async function pingBackend(mode) {
  return axios.get(getBaseURLForMode(mode));
}
