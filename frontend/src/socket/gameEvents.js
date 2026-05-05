// =============================================================================
//  GEODASH — frontend/src/socket/gameEvents.js
//  Funciones para emitir y escuchar eventos del juego multijugador
// =============================================================================

import socket from './socket';

export const joinRoom = (roomId, userId, username) => {
    socket.emit('join_room', { roomId, userId, username });
};

export const createRoom = (userId, username, levelId) => {
    socket.emit('create_room', { userId, username, levelId });
};

export const startGame = (roomId) => {
    socket.emit('start_game', { roomId });
};

export const sendPosition = (roomId, x, y, score) => {
    socket.emit('player_update', { roomId, x, y, score });
};

export const sendDied = (roomId) => {
    socket.emit('player_died', { roomId });
};

export const sendFinished = (roomId, score, coinsCollected) => {
    socket.emit('player_finished', { roomId, score, coinsCollected });
};

export const onRoomState    = (cb) => socket.on('room_state',      cb);
export const onGameStarted  = (cb) => socket.on('game_started',    cb);
export const onGameOver     = (cb) => socket.on('game_over',       cb);
export const onPlayerJoined = (cb) => socket.on('player_joined',   cb);
export const onPlayerLeft   = (cb) => socket.on('player_left',     cb);
export const onRoomCreated  = (cb) => socket.on('room_created',    cb);

export const offGameEvents = () => {
    ['room_state','game_started','game_over','player_joined','player_left','room_created']
        .forEach(ev => socket.off(ev));
};