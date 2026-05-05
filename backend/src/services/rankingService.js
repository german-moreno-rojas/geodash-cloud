import redis from '../config/redis.js';
import pool from '../config/db.js';

export const getTop10 = async () => {
  const cached = await redis.get('ranking_top10');

  if (cached) return JSON.parse(cached);

  const result = await pool.query(`SELECT * FROM ranking_top10`);

  await redis.set('ranking_top10', JSON.stringify(result.rows), 'EX', 10);

  return result.rows;
};