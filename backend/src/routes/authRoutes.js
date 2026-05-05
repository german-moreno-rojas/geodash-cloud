import { Router } from 'express';
import { register, login } from '../services/authService.js';
import { validateFields, validatePassword } from '../middleware/validateMiddleware.js';

const router = Router();

// POST /api/auth/register
router.post(
  '/register',
  validateFields('username', 'email', 'password'),
  validatePassword,
  async (req, res, next) => {
    try {
      const { username, email, password } = req.body;
      const result = await register({ username, email, password });
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  validateFields('username', 'password'),
  async (req, res, next) => {
    try {
      const { username, password } = req.body;
      const result = await login({ username, password });
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

export default router;