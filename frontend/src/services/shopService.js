import api from './api.js';

// Catálogo completo de skins marcando owned y equipped del usuario autenticado
export async function getSkins() {
  const { data } = await api.get('/shop/skins');
  return data;
}

// Comprar una skin con monedas
export async function buySkin(skinId) {
  const { data } = await api.post(`/shop/skins/buy/${skinId}`);
  return data;
}

// Equipar una skin que ya posees
export async function equipSkin(skinId) {
  const { data } = await api.post(`/shop/skins/equip/${skinId}`);
  return data;
}