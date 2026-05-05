import { useState, useEffect } from 'react';
import { getSession, isAuthenticated } from '../services/authService.js';

// Hook para acceder a los datos de sesión del usuario autenticado
// Evita repetir localStorage.getItem() en cada componente
export default function useAuth() {
  const [session, setSession] = useState(() => getSession());
  const [isAuth,  setIsAuth]  = useState(() => isAuthenticated());

  useEffect(() => {
    // Actualizar sesión si localStorage cambia en otra pestaña
    const handleStorage = () => {
      setSession(getSession());
      setIsAuth(isAuthenticated());
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Actualizar monedas localmente sin hacer una llamada a la API
  const updateCoins = (newCoins) => {
    localStorage.setItem('coins', String(newCoins));
    setSession(prev => ({ ...prev, coins: newCoins }));
  };

  return {
    isAuth,
    userId:   session.userId,
    username: session.username,
    coins:    session.coins,
    token:    session.token,
    updateCoins,
  };
}