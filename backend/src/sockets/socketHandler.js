import { Server } from 'socket.io';
import redis from '../config/redis.js';
import { getTop10 } from '../services/rankingService.js';

export default function initSockets(server) {
  const io = new Server(server, {
    cors: { origin: '*' },
  });

  io.on('connection', (socket) => {
    console.log('Cliente conectado:', socket.id);

    socket.on('subscribe_ranking', async () => {
      const ranking = await getTop10();
      socket.emit('ranking:update', ranking);
    });

    socket.on('disconnect', () => {
      console.log('Cliente desconectado');
    });
  });

  return io;
}