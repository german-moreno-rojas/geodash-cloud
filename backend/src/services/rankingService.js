import pool  from '../config/db.js';
import redis from '../config/redis.js';

// Obtiene el top 10 desde Redis (tiempo real)
// Si Redis no tiene datos aún, cae a PostgreSQL como respaldo
export async function getTop10() {
  try {
    // zrevrange → sorted set de mayor a menor, con scores
    const raw = await redis.zrevrange('ranking:global', 0, 9, 'WITHSCORES');

    if (raw.length === 0) {
      return await getTop10FromDB();
    }

    // raw = ['userId1', 'score1', 'userId2', 'score2', ...]
    const pairs = [];
    for (let i = 0; i < raw.length; i += 2) {
      pairs.push({ userId: parseInt(raw[i]), score: parseInt(raw[i + 1]) });
    }

    // Enriquecer con username y skin desde PostgreSQL
    const userIds = pairs.map(p => p.userId);
    const result  = await pool.query(
      `SELECT u.id, u.username, s.name AS skin_name, s.asset_url AS skin_url
       FROM users u
       LEFT JOIN user_skins us ON us.user_id = u.id AND us.equipped = true
       LEFT JOIN skins s       ON s.id = us.skin_id
       WHERE u.id = ANY($1)`,
      [userIds]
    );

    const usersMap = {};
    result.rows.forEach(u => { usersMap[u.id] = u; });

    return pairs.map((p, i) => ({
      rank:      i + 1,
      userId:    p.userId,
      username:  usersMap[p.userId]?.username  || 'Desconocido',
      score:     p.score,
      skin_name: usersMap[p.userId]?.skin_name || 'Default',
      skin_url:  usersMap[p.userId]?.skin_url  || null,
    }));

  } catch (err) {
    console.error('[RANKING] Error leyendo Redis, usando DB:', err.message);
    return await getTop10FromDB();
  }
}

// Actualiza el score en Redis al terminar una partida
// GT = solo actualiza si el nuevo score es MAYOR que el existente
export async function updateScore(userId, score) {
  await redis.zadd('ranking:global', 'GT', score, String(userId));
}

// Respaldo: top 10 directo desde PostgreSQL
async function getTop10FromDB() {
  const result = await pool.query(
    `SELECT u.id AS "userId", u.username, u.total_score AS score,
            s.name AS skin_name, s.asset_url AS skin_url,
            RANK() OVER (ORDER BY u.total_score DESC) AS rank
     FROM users u
     LEFT JOIN user_skins us ON us.user_id = u.id AND us.equipped = true
     LEFT JOIN skins s       ON s.id = us.skin_id
     ORDER BY u.total_score DESC
     LIMIT 10`
  );
  return result.rows;
}