// =============================================================================
//  GEODASH — frontend/src/socket/rankingEvents.js
//  Suscripción al ranking en tiempo real
// =============================================================================

import socket from './socket';

// Solicitar el ranking actual y suscribirse a actualizaciones
export const subscribeRanking = (callback) => {
    socket.emit('subscribe_ranking');
    socket.on('ranking:update', callback);
};

export const unsubscribeRanking = () => {
    socket.off('ranking:update');
};