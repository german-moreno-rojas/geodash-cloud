import socket from './socket.js';

// -----------------------------------------------------------------------------
// EMITIR — el cliente envía eventos al servidor
// -----------------------------------------------------------------------------

export const createRoom = (userId, username, levelId) =>
  socket.emit('create_room', { userId, username, levelId });

export const joinRoom = (roomId, userId, username) =>
  socket.emit('join_room', { roomId, userId, username });

export const startGame = (roomId) =>
  socket.emit('start_game', { roomId });

export const sendPosition = (roomId, x, y, score) =>
  socket.emit('player_update', { roomId, x, y, score });

export const sendDied = (roomId) =>
  socket.emit('player_died', { roomId });

export const sendFinished = (roomId, score, coinsCollected) =>
  socket.emit('player_finished', { roomId, score, coinsCollected });

// -----------------------------------------------------------------------------
// ESCUCHAR — el cliente recibe eventos del servidor
// -----------------------------------------------------------------------------

export const onRoomCreated   = (cb) => socket.on('room_created',    cb);
export const onPlayerJoined  = (cb) => socket.on('player_joined',   cb);
export const onGameStarted   = (cb) => socket.on('game_started',    cb);
export const onRoomState     = (cb) => socket.on('room_state',      cb);
export const onPlayerDied    = (cb) => socket.on('player_died',     cb);
export const onPlayerLeft    = (cb) => socket.on('player_left',     cb);
export const onPlayerFinished= (cb) => socket.on('player_finished', cb);
export const onGameOver      = (cb) => socket.on('game_over',       cb);
export const onError         = (cb) => socket.on('error',           cb);

// -----------------------------------------------------------------------------
// LIMPIAR — remover listeners al desmontar el componente
// Evita memory leaks y listeners duplicados si el usuario entra y sale del juego
// -----------------------------------------------------------------------------
export const offGameEvents = () => {
  [
    'room_created', 'player_joined', 'game_started',
    'room_state',   'player_died',   'player_left',
    'player_finished', 'game_over',  'error'
  ].forEach(event => socket.off(event));
};