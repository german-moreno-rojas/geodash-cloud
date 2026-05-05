import express from 'express';
import auth from '../middleware/authMiddleware.js';
import { placeBet } from '../services/betService.js';

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const result = await placeBet(req.user.id, req.body.amount);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;