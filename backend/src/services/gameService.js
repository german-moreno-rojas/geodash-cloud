import pool               from '../config/db.js';
import { updateScore }    from './rankingService.js';

export async function saveScore({ userId, levelId, score, coinsCollected, completed, timeSeconds, isMultiplayer, roomId }) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Guardar la partida en el historial
    await client.query(
      `INSERT INTO scores
         (user_id, level_id, score, coins_collected, completed, time_seconds, is_multiplayer, room_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [userId, levelId, score, coinsCollected, completed, timeSeconds, isMultiplayer, roomId]
    );

    // Sumar monedas al usuario si completó el nivel
    if (completed && coinsCollected > 0) {
      await client.query(
        `UPDATE users SET coins = coins + $1 WHERE id = $2`,
        [coinsCollected, userId]
      );
    }

    await client.query('COMMIT');

    // Actualizar Redis con el nuevo score (fuera de la transacción — no crítico)
    // GT = solo actualiza si el nuevo score es mayor al existente en el sorted set
    await updateScore(userId, score);

    return { message: 'Partida guardada', score, coinsCollected };

  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function getLevels() {
  const result = await pool.query(
    `SELECT id, name, difficulty, max_coins
     FROM levels
     WHERE is_active = true
     ORDER BY id ASC`
  );
  return result.rows;
}