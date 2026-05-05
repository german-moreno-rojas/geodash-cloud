import pool from '../config/db.js';

export async function getSkins(userId) {
  const result = await pool.query(
    `SELECT s.*,
            CASE WHEN us.skin_id IS NOT NULL THEN true ELSE false END AS owned,
            CASE WHEN us.equipped = true      THEN true ELSE false END AS equipped
     FROM skins s
     LEFT JOIN user_skins us ON us.skin_id = s.id AND us.user_id = $1
     WHERE s.is_active = true
     ORDER BY s.price ASC`,
    [userId]
  );
  return result.rows;
}

export async function buySkin(userId, skinId) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Bloquear fila del usuario — evita race condition igual que en betService
    const userRes = await client.query(
      `SELECT id, coins FROM users WHERE id = $1 FOR UPDATE`,
      [userId]
    );
    const user = userRes.rows[0];

    if (!user) {
      throw Object.assign(new Error('Usuario no encontrado'), { status: 404 });
    }

    const skinRes = await client.query(
      `SELECT * FROM skins WHERE id = $1 AND is_active = true`,
      [skinId]
    );
    const skin = skinRes.rows[0];

    if (!skin) {
      throw Object.assign(new Error('Skin no encontrada'), { status: 404 });
    }

    // Verificar si ya la posee
    const owned = await client.query(
      `SELECT 1 FROM user_skins WHERE user_id = $1 AND skin_id = $2`,
      [userId, skinId]
    );

    if (owned.rows.length > 0) {
      throw Object.assign(new Error('Ya posees esta skin'), { status: 409 });
    }

    if (user.coins < skin.price) {
      throw Object.assign(new Error('Fondos insuficientes'), { status: 400 });
    }

    // Descontar monedas
    await client.query(
      `UPDATE users SET coins = coins - $1 WHERE id = $2`,
      [skin.price, userId]
    );

    // Agregar al inventario
    await client.query(
      `INSERT INTO user_skins (user_id, skin_id) VALUES ($1, $2)`,
      [userId, skinId]
    );

    await client.query('COMMIT');

    return {
      message:    'Skin comprada exitosamente',
      skin,
      new_coins:  user.coins - skin.price
    };

  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function equipSkin(userId, skinId) {
  // Verificar que el usuario posee la skin
  const owned = await pool.query(
    `SELECT 1 FROM user_skins WHERE user_id = $1 AND skin_id = $2`,
    [userId, skinId]
  );

  if (owned.rows.length === 0) {
    throw Object.assign(new Error('No posees esta skin'), { status: 403 });
  }

  // Desequipar todas las skins del usuario
  await pool.query(
    `UPDATE user_skins SET equipped = false WHERE user_id = $1`,
    [userId]
  );

  // Equipar la seleccionada
  await pool.query(
    `UPDATE user_skins SET equipped = true WHERE user_id = $1 AND skin_id = $2`,
    [userId, skinId]
  );

  return { message: 'Skin equipada' };
}