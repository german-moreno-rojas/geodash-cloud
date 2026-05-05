import express from 'express';
import cors from 'cors';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import rankingRoutes from './routes/rankingRoutes.js';
import betRoutes from './routes/betRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/ranking', rankingRoutes);
app.use('/api/bets', betRoutes);

app.get('/health', (_, res) => res.send('OK'));

export default app;