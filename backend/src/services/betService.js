import pool from '../config/db.js';
import { rollDice } from '../utils/dice.js';

export async function placeBet(userId, amount) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // SELECT FOR UPDATE — bloquea la fila del usuario durante la transacción
    // Evita race condition: dos apuestas simultáneas no pueden leer el mismo saldo
    const userRes = await client.query(
      `SELECT id, coins FROM users WHERE id = $1 FOR UPDATE`,
      [userId]
    );

    const user = userRes.rows[0];

    if (!user) {
      throw Object.assign(new Error('Usuario no encontrado'), { status: 404 });
    }

    if (user.coins < amount) {
      throw Object.assign(new Error('Fondos insuficientes'), { status: 400 });
    }

    const playerDice = rollDice();
    const houseDice  = rollDice();
    const won        = playerDice > houseDice;

    const coinsBefore = user.coins;
    const coinsAfter  = won
      ? user.coins + amount   // gana: recupera lo apostado + gana lo mismo
      : user.coins - amount;  // pierde: se descuenta lo apostado

    // Actualizar saldo
    await client.query(
      `UPDATE users SET coins = $1 WHERE id = $2`,
      [coinsAfter, userId]
    );

    // Guardar historial de apuesta
    await client.query(
      `INSERT INTO bets (user_id, amount, player_dice, house_dice, won, coins_before, coins_after)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, amount, playerDice, houseDice, won, coinsBefore, coinsAfter]
    );

    await client.query('COMMIT');

    return {
      player_dice:  playerDice,
      house_dice:   houseDice,
      won,
      amount,
      coins_before: coinsBefore,
      coins_after:  coinsAfter
    };

  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}