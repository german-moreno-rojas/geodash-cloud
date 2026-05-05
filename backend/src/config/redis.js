import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL || 'redis://redis:6379', {
  retryStrategy: (times) => {
    if (times > 5) {
      console.error('[REDIS] Demasiados reintentos, abortando conexión');
      return null;
    }
    const delay = Math.min(times * 500, 3000);
    console.log(`[REDIS] Reintentando conexión en ${delay}ms... (intento ${times})`);
    return delay;
  },
  lazyConnect: false,
  maxRetriesPerRequest: 3,
});

redis.on('connect',      () => console.log('[REDIS] Conectado'));
redis.on('ready',        () => console.log('[REDIS] Listo para recibir comandos'));
redis.on('error',        (err) => console.error('[REDIS] Error:', err.message));
redis.on('reconnecting', () => console.log('[REDIS] Reconectando...'));
redis.on('close',        () => console.log('[REDIS] Conexión cerrada'));

export default redis;