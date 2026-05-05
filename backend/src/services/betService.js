import pool from '../config/db.js';

const roll = () => Math.floor(Math.random() * 6) + 1;

export const placeBet = async (userId, amount) => {
  const player = roll();
  const house = roll();

  const userRes = await pool.query(
    `SELECT coins FROM users WHERE id=$1`,
    [userId]
  );

  const coins = userRes.rows[0].coins;
  if (coins < amount) throw new Error('Fondos insuficientes');

  const won = player > house;
  const newCoins = won ? coins + amount : coins - amount;

  await pool.query(
    `UPDATE users SET coins=$1 WHERE id=$2`,
    [newCoins, userId]
  );

  return {
    player_dice: player,
    house_dice: house,
    won,
    amount,
    coins_after: newCoins,
  };
};