import express from 'express';
import auth from '../middleware/authMiddleware.js';
import { getSkins, buySkin, equipSkin } from '../services/shopService.js';

const router = express.Router();

router.get('/skins', auth, async (req, res) => {
  const data = await getSkins(req.user.id);
  res.json(data);
});

router.post('/skins/buy/:id', auth, async (req, res) => {
  try {
    const skin = await buySkin(req.user.id, req.params.id);
    res.json({ skin });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post('/skins/equip/:id', auth, async (req, res) => {
  await equipSkin(req.user.id, req.params.id);
  res.json({ success: true });
});

export default router;