import api from './api.js';

// Obtiene el top 10 por REST — carga inicial antes de que Socket.IO empiece a emitir
export async function getRanking() {
  const { data } = await api.get('/ranking');
  return data;
}