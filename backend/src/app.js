import express from 'express';
import cors from 'cors';

import authRoutes    from './routes/authRoutes.js';
import userRoutes    from './routes/userRoutes.js';
import rankingRoutes from './routes/rankingRoutes.js';
import betRoutes     from './routes/betRoutes.js';
import shopRoutes    from './routes/shopRoutes.js';
import gameRoutes    from './routes/gameRoutes.js';

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.use('/api/auth',    authRoutes);
app.use('/api/user',    userRoutes);
app.use('/api/ranking', rankingRoutes);
app.use('/api/bets',    betRoutes);
app.use('/api/shop',    shopRoutes);
app.use('/api/game',    gameRoutes);

// Health check — usado por Docker HEALTHCHECK y Nginx
app.get('/health', (_, res) => res.json({
  status: 'ok',
  service: 'geodash-backend',
  timestamp: new Date().toISOString()
}));

// Manejador de errores global — debe ir al final
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.path} →`, err.message);
  res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor' });
});

export default app;