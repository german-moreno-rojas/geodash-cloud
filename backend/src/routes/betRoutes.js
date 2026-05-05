import { Router }    from 'express';
import pool          from '../config/db.js';
import { placeBet }  from '../services/betService.js';
import authMiddleware from '../middleware/authMiddleware.js';
import { validateFields, validateAmount } from '../middleware/validateMiddleware.js';

const router = Router();

// POST /api/bets — realizar una apuesta
router.post(
  '/',
  authMiddleware,
  validateFields('amount'),
  validateAmount,
  async (req, res, next) => {
    try {
      const result = await placeBet(req.user.id, req.body.amount);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/bets/history — historial de apuestas del usuario
router.get('/history', authMiddleware, async (req, res, next) => {
  try {
    const result = import pool from '../config/db.js';

const poolInstance = pool;

    const result = await poolInstance.query(
      `SELECT id, amount, player_dice, house_dice, won, coins_before, coins_after, created_at
       FROM bets
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 20`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

export default router;