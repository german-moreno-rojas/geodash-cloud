import express from 'express';
import pool from '../config/db.js';
import auth from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/me', auth, async (req, res) => {
  const result = await pool.query(
    `SELECT id, username, coins FROM users WHERE id=$1`,
    [req.user.id]
  );
  res.json(result.rows[0]);
});

export default router;