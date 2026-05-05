// =============================================================================
//  GEODASH — frontend/src/socket/socket.js
//  Instancia singleton de Socket.IO — se reutiliza en toda la app
// =============================================================================

import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost';

// Singleton: solo se crea una conexión aunque se importe en múltiples archivos
const socket = io(SOCKET_URL, {
    transports: ['polling', 'websocket'],
    autoConnect: true,
});

socket.on('connect',    () => console.log('[SOCKET] Conectado:', socket.id));
socket.on('disconnect', () => console.log('[SOCKET] Desconectado'));
socket.on('error',      (err) => console.error('[SOCKET] Error:', err));

export default socket;