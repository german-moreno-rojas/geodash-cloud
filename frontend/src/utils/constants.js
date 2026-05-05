// =============================================================================
//  GeoDash — constants.js
//  Constantes globales del juego y la app
// =============================================================================

// Juego
export const MAX_PLAYERS       = 4;
export const MAX_COINS         = 3;
export const COMPLETION_BONUS  = 500;
export const COIN_VALUE        = 100;
export const DISTANCE_VALUE    = 10;

// Física del juego (Phaser)
export const GRAVITY           = 800;
export const JUMP_FORCE        = -520;
export const PLAYER_SPEED      = 300;
export const GROUND_Y          = 500;

// Niveles
export const DIFFICULTY_COLORS = {
  easy:    '#2a9d8f',
  medium:  '#f4a261',
  hard:    '#e63946',
  extreme: '#a855f7',
};

export const DIFFICULTY_LABELS = {
  easy:    'Fácil',
  medium:  'Medio',
  hard:    'Difícil',
  extreme: 'Extremo',
};

// Rareza de skins
export const RARITY_COLORS = {
  common:    '#888899',
  rare:      '#00b4d8',
  epic:      '#a855f7',
  legendary: '#f4a261',
};

export const RARITY_LABELS = {
  common:    'Común',
  rare:      'Raro',
  epic:      'Épico',
  legendary: 'Legendario',
};

// API
export const API_URL    = import.meta.env.VITE_API_URL    || 'http://localhost/api';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost';