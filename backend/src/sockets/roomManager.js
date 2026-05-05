// Estado de salas en memoria
// En producción con múltiples instancias se usaría Redis pub/sub
const rooms = {};

// -----------------------------------------------------------------------------
// Crear sala nueva
// -----------------------------------------------------------------------------
export function createRoom(io, socket, { userId, username, levelId, maxPlayers = 4 }) {
  const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

  rooms[roomId] = {
    id:         roomId,
    levelId:    levelId || 1,
    maxPlayers: Math.min(maxPlayers, 4), // máximo 4 jugadores
    status:     'waiting',
    players:    [{
      userId,
      username,
      socketId: socket.id,
      x:        0,
      y:        300,
      alive:    true,
      score:    0,
      isHost:   true
    }]
  };

  socket.join(roomId);
  socket.emit('room_created', { roomId, room: rooms[roomId] });
  console.log(`[ROOMS] Sala creada: ${roomId} por ${username}`);
}

// -----------------------------------------------------------------------------
// Unirse a sala existente
// -----------------------------------------------------------------------------
export function joinRoom(io, socket, { roomId, userId, username }) {
  const room = rooms[roomId];

  if (!room)
    return socket.emit('error', { message: 'Sala no encontrada' });

  if (room.status !== 'waiting')
    return socket.emit('error', { message: 'La partida ya comenzó' });

  if (room.players.length >= room.maxPlayers)
    return socket.emit('error', { message: 'Sala llena' });

  room.players.push({
    userId,
    username,
    socketId: socket.id,
    x:        0,
    y:        300,
    alive:    true,
    score:    0,
    isHost:   false
  });

  socket.join(roomId);
  io.to(roomId).emit('player_joined', { room, newPlayer: username });
  console.log(`[ROOMS] ${username} se unió a ${roomId}`);
}

// -----------------------------------------------------------------------------
// Iniciar partida (solo el host)
// -----------------------------------------------------------------------------
export function startGame(io, socket, { roomId }) {
  const room = rooms[roomId];
  if (!room) return;

  const player = room.players.find(p => p.socketId === socket.id);

  if (!player?.isHost)
    return socket.emit('error', { message: 'Solo el host puede iniciar la partida' });

  if (room.players.length < 1)
    return socket.emit('error', { message: 'Se necesita al menos 1 jugador' });

  room.status = 'playing';
  io.to(roomId).emit('game_started', { room });
  console.log(`[ROOMS] Partida iniciada en ${roomId} con ${room.players.length} jugadores`);
}

// -----------------------------------------------------------------------------
// Actualización de posición en tiempo real (cada frame)
// -----------------------------------------------------------------------------
export function playerUpdate(io, socket, { roomId, x, y, score }) {
  const room = rooms[roomId];
  if (!room || room.status !== 'playing') return;

  const player = room.players.find(p => p.socketId === socket.id);
  if (player) {
    player.x     = x;
    player.y     = y;
    player.score = score;
  }

  // Broadcast a los demás jugadores de la sala (no al emisor)
  socket.to(roomId).emit('room_state', {
    players: room.players.map(p => ({
      userId:   p.userId,
      username: p.username,
      x:        p.x,
      y:        p.y,
      alive:    p.alive,
      score:    p.score
    }))
  });
}

// -----------------------------------------------------------------------------
// Jugador murió
// -----------------------------------------------------------------------------
export function playerDied(io, socket, { roomId }) {
  const room = rooms[roomId];
  if (!room) return;

  const player = room.players.find(p => p.socketId === socket.id);
  if (player) player.alive = false;

  io.to(roomId).emit('player_died', { username: player?.username });

  // Si todos murieron terminar la partida
  const allDead = room.players.every(p => !p.alive);
  if (allDead) {
    room.status = 'finished';
    io.to(roomId).emit('game_over', {
      reason:  'all_dead',
      players: room.players
    });
    scheduleCleanup(roomId);
  }
}

// -----------------------------------------------------------------------------
// Jugador completó el nivel
// -----------------------------------------------------------------------------
export function playerFinished(io, socket, { roomId, score, coinsCollected }) {
  const room = rooms[roomId];
  if (!room) return;

  const player = room.players.find(p => p.socketId === socket.id);
  if (player) {
    player.finished    = true;
    player.finalScore  = score;
    player.finalCoins  = coinsCollected;
  }

  io.to(roomId).emit('player_finished', {
    username: player?.username,
    score
  });

  // Si todos terminaron o murieron → fin de partida
  const allDone = room.players.every(p => p.finished || !p.alive);
  if (allDone) {
    room.status = 'finished';

    const ranking = room.players
      .filter(p => p.finished)
      .sort((a, b) => b.finalScore - a.finalScore)
      .map((p, i) => ({ rank: i + 1, username: p.username, score: p.finalScore }));

    io.to(roomId).emit('game_over', { reason: 'all_done', ranking, players: room.players });
    scheduleCleanup(roomId);
  }
}

// -----------------------------------------------------------------------------
// Desconexión — remover jugador de su sala
// -----------------------------------------------------------------------------
export function handleDisconnect(io, socket) {
  for (const roomId in rooms) {
    const room = rooms[roomId];
    const idx  = room.players.findIndex(p => p.socketId === socket.id);

    if (idx !== -1) {
      const [removed] = room.players.splice(idx, 1);
      io.to(roomId).emit('player_left', { username: removed.username });

      // Si la sala queda vacía eliminarla
      if (room.players.length === 0) {
        delete rooms[roomId];
        console.log(`[ROOMS] Sala eliminada por vacía: ${roomId}`);
      }
      break;
    }
  }
}

// -----------------------------------------------------------------------------
// Limpiar sala 10 segundos después de terminar
// -----------------------------------------------------------------------------
function scheduleCleanup(roomId) {
  setTimeout(() => {
    if (rooms[roomId]) {
      delete rooms[roomId];
      console.log(`[ROOMS] Sala limpiada: ${roomId}`);
    }
  }, 10000);
}