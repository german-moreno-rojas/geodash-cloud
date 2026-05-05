import express from 'express';
import { register, login } from '../services/authService.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const data = await register(req.body);
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const data = await login(req.body);
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;