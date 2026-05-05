import { Router } from 'express';
import pool              from '../config/db.js';
import authMiddleware    from '../middleware/authMiddleware.js';

const router = Router();

// GET /api/user/me — perfil completo del usuario autenticado
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.username, u.email, u.coins,
              u.total_score, u.games_played, u.games_won,
              u.created_at,
              COALESCE(
                json_agg(
                  json_build_object(
                    'id',          s.id,
                    'name',        s.name,
                    'asset_url',   s.asset_url,
                    'rarity',      s.rarity,
                    'equipped',    us.equipped
                  )
                ) FILTER (WHERE s.id IS NOT NULL),
                '[]'
              ) AS skins
       FROM users u
       LEFT JOIN user_skins us ON us.user_id = u.id
       LEFT JOIN skins s       ON s.id = us.skin_id
       WHERE u.id = $1
       GROUP BY u.id`,
      [req.user.id]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
});

export default router;