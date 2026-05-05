import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost';

// Singleton — una sola conexión compartida por toda la app
// Si se importa en múltiples componentes, todos usan la misma instancia
const socket = io(SOCKET_URL, {
  transports:       ['polling', 'websocket'],
  // polling primero → luego upgrade a websocket automáticamente
  // Necesario porque Nginx debe hacer el handshake HTTP antes del upgrade
  autoConnect:       true,
  reconnection:      true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5,
});

socket.on('connect',         () => console.log('[SOCKET] Conectado:', socket.id));
socket.on('disconnect',      (reason) => console.log('[SOCKET] Desconectado:', reason));
socket.on('reconnect',       (attempt) => console.log('[SOCKET] Reconectado en intento:', attempt));
socket.on('reconnect_error', (err) => console.error('[SOCKET] Error reconectando:', err.message));
socket.on('connect_error',   (err) => console.error('[SOCKET] Error de conexión:', err.message));

export default socket;