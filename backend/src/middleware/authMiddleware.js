import { verifyToken } from '../utils/jwt.js';

export default function (req, res, next) {
  const auth = req.headers.authorization;

  if (!auth) return res.status(401).json({ error: 'No token' });

  try {
    const token = auth.split(' ')[1];
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido' });
  }
}