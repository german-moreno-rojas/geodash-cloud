import { Server }                                from 'socket.io';
import { createRoom, joinRoom, startGame,
         playerUpdate, playerDied,
         playerFinished, handleDisconnect }      from './roomManager.js';
import { getTop10 }                              from '../services/rankingService.js';

export default function initSockets(server) {
  const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
    transports: ['polling', 'websocket'],
  });

  io.on('connection', (socket) => {
    console.log(`[SOCKET] Conectado: ${socket.id}`);

    // -------------------------------------------------------------------------
    // SALAS — multijugador
    // -------------------------------------------------------------------------
    socket.on('create_room', (data) =>
      createRoom(io, socket, data)
    );

    socket.on('join_room', (data) =>
      joinRoom(io, socket, data)
    );

    socket.on('start_game', (data) =>
      startGame(io, socket, data)
    );

    socket.on('player_update', (data) =>
      playerUpdate(io, socket, data)
    );

    socket.on('player_died', (data) =>
      playerDied(io, socket, data)
    );

    socket.on('player_finished', (data) =>
      playerFinished(io, socket, data)
    );

    // -------------------------------------------------------------------------
    // RANKING — tiempo real
    // -------------------------------------------------------------------------
    socket.on('subscribe_ranking', async () => {
      try {
        const top10 = await getTop10();
        socket.emit('ranking:update', top10);
      } catch (err) {
        console.error('[SOCKET] Error enviando ranking:', err.message);
      }
    });

    // -------------------------------------------------------------------------
    // DESCONEXIÓN
    // -------------------------------------------------------------------------
    socket.on('disconnect', () => {
      console.log(`[SOCKET] Desconectado: ${socket.id}`);
      handleDisconnect(io, socket);
    });
  });

  // Exponer io para que gameRoutes pueda emitir ranking:update al guardar score
  server.io = io;
}