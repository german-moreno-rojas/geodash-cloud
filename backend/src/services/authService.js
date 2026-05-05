import pool from '../config/db.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { signToken } from '../utils/jwt.js';

export const register = async ({ username, email, password }) => {
  const hashed = await hashPassword(password);

  const result = await pool.query(
    `INSERT INTO users (username, email, password_hash)
     VALUES ($1,$2,$3) RETURNING id, username`,
    [username, email, hashed]
  );

  const user = result.rows[0];
  const token = signToken({ id: user.id, username: user.username });

  return { user, token };
};

export const login = async ({ username, password }) => {
  const result = await pool.query(
    `SELECT * FROM users WHERE username = $1`,
    [username]
  );

  const user = result.rows[0];
  if (!user) throw new Error('Usuario no existe');

  const valid = await comparePassword(password, user.password_hash);
  if (!valid) throw new Error('Contraseña incorrecta');

  const token = signToken({ id: user.id, username: user.username });

  return {
    token,
    user: { id: user.id, username: user.username },
  };
};