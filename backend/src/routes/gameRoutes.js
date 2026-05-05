import express from 'express';
import auth from '../middleware/authMiddleware.js';
import pool from '../config/db.js';

const router = express.Router();

router.post('/finish', auth, async (req, res) => {
  const { score, coins_collected, level_id } = req.body;

  await pool.query(`
    INSERT INTO scores(user_id, level_id, score, coins_collected, completed)
    VALUES ($1,$2,$3,$4,TRUE)
  `, [req.user.id, level_id, score, coins_collected]);

  res.json({ success: true });
});

export default router;