import api from './api.js';

// Obtener niveles disponibles desde la DB
export async function getLevels() {
  const { data } = await api.get('/game/levels');
  return data;
}

// Guardar resultado de una partida al terminar
export async function finishGame({
  levelId,
  score,
  coinsCollected = 0,
  completed      = false,
  timeSeconds    = null,
  isMultiplayer  = false,
  roomId         = null,
}) {
  const { data } = await api.post('/game/finish', {
    levelId,
    score,
    coinsCollected,
    completed,
    timeSeconds,
    isMultiplayer,
    roomId,
  });
  return data;
}