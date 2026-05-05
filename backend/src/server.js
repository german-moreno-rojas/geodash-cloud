import 'dotenv/config';
import http from 'http';
import app from './app.js';
import initSockets from './sockets/socketHandler.js';
import pool from './config/db.js';
import redis from './config/redis.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

initSockets(server);

// Espera a PostgreSQL antes de arrancar (hasta 5 reintentos cada 3s)
async function waitForDB() {
  for (let i = 1; i <= 5; i++) {
    try {
      await pool.query('SELECT 1');
      console.log('[DB] PostgreSQL conectado');
      return;
    } catch {
      console.log(`[DB] Esperando PostgreSQL... intento ${i}/5`);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
  throw new Error('[DB] No se pudo conectar a PostgreSQL después de 5 intentos');
}

async function start() {
  try {
    await waitForDB();

    await redis.ping();
    console.log('[REDIS] Redis conectado');

    server.listen(PORT, () => {
      console.log(`[SERVER] GeoDash backend corriendo en puerto ${PORT}`);
      console.log(`[SERVER] Modo: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    console.error('[FATAL]', err.message);
    process.exit(1);
  }
}

start();