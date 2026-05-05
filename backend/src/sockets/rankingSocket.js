import { getTop10 } from '../services/rankingService.js';

export const handleRanking = (socket) => {
  socket.on('subscribe_ranking', async () => {
    const data = await getTop10();
    socket.emit('ranking:update', data);
  });
};