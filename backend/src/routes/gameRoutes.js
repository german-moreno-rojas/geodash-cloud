import { Router }                  from 'express';
import { saveScore, getLevels }    from '../services/gameService.js';
import authMiddleware              from '../middleware/authMiddleware.js';
import { validateFields }          from '../middleware/validateMiddleware.js';

const router = Router();

// GET /api/game/levels — lista de niveles disponibles
router.get('/levels', authMiddleware, async (req, res, next) => {
  try {
    const levels = await getLevels();
    res.json(levels);
  } catch (err) {
    next(err);
  }
});

// POST /api/game/finish — guardar resultado de una partida
router.post(
  '/finish',
  authMiddleware,
  validateFields('levelId', 'score'),
  async (req, res, next) => {
    try {
      const {
        levelId,
        score,
        coinsCollected = 0,
        completed      = false,
        timeSeconds    = null,
        isMultiplayer  = false,
        roomId         = null
      } = req.body;

      const result = await saveScore({
        userId:        req.user.id,
        levelId:       parseInt(levelId),
        score:         parseInt(score),
        coinsCollected: Math.min(parseInt(coinsCollected) || 0, 3), // máximo 3 monedas
        completed,
        timeSeconds,
        isMultiplayer,
        roomId
      });

      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }
);

export default router;