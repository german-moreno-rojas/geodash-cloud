import express from 'express';
import { getTop10 } from '../services/rankingService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const data = await getTop10();
  res.json(data);
});

export default router;