import { getTop10 } from '../services/rankingService.js';

// Emite el ranking actualizado a todos los clientes conectados
// Se llama desde gameRoutes después de guardar un score
export async function broadcastRanking(io) {
  try {
    const top10 = await getTop10();
    io.emit('ranking:update', top10);
    console.log('[RANKING] Ranking emitido a todos los clientes');
  } catch (err) {
    console.error('[RANKING] Error emitiendo ranking:', err.message);
  }
}