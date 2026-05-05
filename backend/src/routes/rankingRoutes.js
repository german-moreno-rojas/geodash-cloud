import { Router }   from 'express';
import { getTop10 } from '../services/rankingService.js';

const router = Router();

// GET /api/ranking — top 10 global
// Primero intenta Redis, cae a PostgreSQL si Redis está vacío
router.get('/', async (req, res, next) => {
  try {
    const top10 = await getTop10();
    res.json(top10);
  } catch (err) {
    next(err);
  }
});

export default router;