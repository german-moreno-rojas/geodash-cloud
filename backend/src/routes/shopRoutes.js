import { Router }                       from 'express';
import { getSkins, buySkin, equipSkin } from '../services/shopService.js';
import authMiddleware                   from '../middleware/authMiddleware.js';

const router = Router();

// GET /api/shop/skins — catálogo completo marcando owned y equipped por usuario
router.get('/skins', authMiddleware, async (req, res, next) => {
  try {
    const skins = await getSkins(req.user.id);
    res.json(skins);
  } catch (err) {
    next(err);
  }
});

// POST /api/shop/skins/buy/:id — comprar una skin
router.post('/skins/buy/:id', authMiddleware, async (req, res, next) => {
  try {
    const skinId = parseInt(req.params.id);

    if (isNaN(skinId)) {
      return res.status(400).json({ error: 'ID de skin inválido' });
    }

    const result = await buySkin(req.user.id, skinId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/shop/skins/equip/:id — equipar una skin que ya posees
router.post('/skins/equip/:id', authMiddleware, async (req, res, next) => {
  try {
    const skinId = parseInt(req.params.id);

    if (isNaN(skinId)) {
      return res.status(400).json({ error: 'ID de skin inválido' });
    }

    const result = await equipSkin(req.user.id, skinId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;