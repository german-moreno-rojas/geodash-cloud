import pool from '../config/db.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { signToken } from '../utils/jwt.js';

export async function register({ username, email, password }) {
  // Verificar si el username ya existe
  const exists = await pool.query(
    `SELECT id FROM users WHERE username = $1 OR email = $2`,
    [username, email]
  );

  if (exists.rows.length > 0) {
    throw Object.assign(
      new Error('El username o email ya está en uso'),
      { status: 409 }
    );
  }

  const password_hash = await hashPassword(password);

  const result = await pool.query(
    `INSERT INTO users (username, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, username, email, coins`,
    [username, email, password_hash]
  );

  const user  = result.rows[0];
  const token = signToken({ id: user.id, username: user.username });

  return { user, token };
}

export async function login({ username, password }) {
  const result = await pool.query(
    `SELECT * FROM users WHERE username = $1`,
    [username]
  );

  const user = result.rows[0];

  if (!user) {
    throw Object.assign(
      new Error('Credenciales incorrectas'),
      { status: 401 }
    );
  }

  const valid = await comparePassword(password, user.password_hash);

  if (!valid) {
    throw Object.assign(
      new Error('Credenciales incorrectas'),
      { status: 401 }
    );
  }

  const token = signToken({ id: user.id, username: user.username });

  return {
    token,
    user: { id: user.id, username: user.username, coins: user.coins }
  };
}