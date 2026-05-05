import socket from './socket.js';

// Solicitar ranking actual y suscribirse a actualizaciones en tiempo real
// El servidor emite 'ranking:update' cada vez que alguien termina una partida
export const subscribeRanking = (callback) => {
  socket.emit('subscribe_ranking');
  socket.on('ranking:update', callback);
};

// Remover listener al desmontar RankingPage — evita memory leaks
export const unsubscribeRanking = () => {
  socket.off('ranking:update');
};