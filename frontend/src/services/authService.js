import api from './api.js';

export async function login({ username, password }) {
  const { data } = await api.post('/auth/login', { username, password });

  // Guardar sesión en localStorage
  localStorage.setItem('token',    data.token);
  localStorage.setItem('userId',   String(data.user.id));
  localStorage.setItem('username', data.user.username);
  localStorage.setItem('coins',    String(data.user.coins));

  return data;
}

export async function register({ username, email, password }) {
  const { data } = await api.post('/auth/register', { username, email, password });

  localStorage.setItem('token',    data.token);
  localStorage.setItem('userId',   String(data.user.id));
  localStorage.setItem('username', data.user.username);
  localStorage.setItem('coins',    String(data.user.coins));

  return data;
}

export function logout() {
  localStorage.clear();
  window.location.href = '/login';
}

export function getSession() {
  return {
    token:    localStorage.getItem('token'),
    userId:   localStorage.getItem('userId'),
    username: localStorage.getItem('username'),
    coins:    parseInt(localStorage.getItem('coins')) || 0,
  };
}

export function isAuthenticated() {
  return !!localStorage.getItem('token');
}