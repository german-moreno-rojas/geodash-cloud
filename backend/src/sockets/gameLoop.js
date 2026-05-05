// =============================================================================
//  gameLoop.js
//  En GeoDash la física corre en el cliente (Phaser.js)
//  Este archivo existe para documentar esa decisión arquitectural
//  y proveer utilidades de validación server-side si se necesitan
// =============================================================================

// Valida que el score enviado por el cliente sea coherente
// Evita que alguien mande score=999999 desde el cliente manipulado
export function validateScore({ score, timeSeconds, levelId }) {
  const MAX_SCORE_PER_SECOND = 100;
  const MAX_LEVEL_TIME       = 300; // 5 minutos máximo por nivel

  if (typeof score !== 'number' || score < 0) {
    return { valid: false, reason: 'Score inválido' };
  }

  if (timeSeconds && timeSeconds > MAX_LEVEL_TIME) {
    return { valid: false, reason: 'Tiempo de partida inválido' };
  }

  // Si el score es absurdamente alto para el tiempo jugado
  if (timeSeconds && score > timeSeconds * MAX_SCORE_PER_SECOND) {
    return { valid: false, reason: 'Score inconsistente con el tiempo de juego' };
  }

  return { valid: true };
}

// Calcula el score final basado en distancia recorrida y monedas
export function calculateScore({ distance = 0, coinsCollected = 0, completed = false }) {
  const distancePoints  = Math.floor(distance) * 10;
  const coinPoints      = Math.min(coinsCollected, 3) * 100;
  const completionBonus = completed ? 500 : 0;

  return distancePoints + coinPoints + completionBonus;
}