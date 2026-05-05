import pool from '../config/db.js';

export const getSkins = async (userId) => {
  const result = await pool.query(`
    SELECT s.*, 
      CASE WHEN us.user_id IS NOT NULL THEN TRUE ELSE FALSE END AS owned,
      us.equipped
    FROM skins s
    LEFT JOIN user_skins us ON us.skin_id = s.id AND us.user_id = $1
  `, [userId]);

  return result.rows;
};

export const buySkin = async (userId, skinId) => {
  const skin = await pool.query(`SELECT * FROM skins WHERE id=$1`, [skinId]);
  const user = await pool.query(`SELECT coins FROM users WHERE id=$1`, [userId]);

  if (user.rows[0].coins < skin.rows[0].price) {
    throw new Error('No tienes suficientes monedas');
  }

  await pool.query(`UPDATE users SET coins = coins - $1 WHERE id=$2`,
    [skin.rows[0].price, userId]);

  await pool.query(`INSERT INTO user_skins(user_id, skin_id) VALUES($1,$2)`,
    [userId, skinId]);

  return skin.rows[0];
};

export const equipSkin = async (userId, skinId) => {
  await pool.query(`UPDATE user_skins SET equipped=false WHERE user_id=$1`, [userId]);
  await pool.query(`UPDATE user_skins SET equipped=true WHERE user_id=$1 AND skin_id=$2`,
    [userId, skinId]);
};