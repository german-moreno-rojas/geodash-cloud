import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  host:     process.env.DB_HOST     || 'db',
  port:     process.env.DB_PORT     || 5432,
  database: process.env.DB_NAME     || 'geodash',
  user:     process.env.DB_USER     || 'geodash_user',
  password: process.env.DB_PASSWORD || 'geodash_pass',
  max:               10,  // máximo de conexiones simultáneas (simula límite de RDS)
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('[DB] Error inesperado en cliente idle:', err.message);
});

export default pool;