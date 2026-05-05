// =============================================================================
//  GEODASH — frontend/src/pages/MenuPage.jsx
//  Menú principal del juego
// =============================================================================

import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function MenuPage() {
    const navigate  = useNavigate();
    const username  = localStorage.getItem('username') || 'Jugador';

    const logout = () => {
        localStorage.clear();
        navigate('/login');
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>🟡 GeoDash</h1>
                <p style={styles.welcome}>Hola, <strong>{username}</strong></p>

                <div style={styles.menu}>
                    <button style={{...styles.btn, background:'#6c63ff'}} onClick={() => navigate('/game?mode=solo')}>
                        🧍 Modo Solitario
                    </button>
                    <button style={{...styles.btn, background:'#00b4d8'}} onClick={() => navigate('/game?mode=multiplayer')}>
                        👥 Multijugador (hasta 4)
                    </button>
                    <button style={{...styles.btn, background:'#f4a261'}} onClick={() => navigate('/ranking')}>
                        🏆 Ranking Top 10
                    </button>
                    <button style={{...styles.btn, background:'#2a9d8f'}} onClick={() => navigate('/shop')}>
                        🛍️ Tienda de Skins
                    </button>
                    <button style={{...styles.btn, background:'#444'}} onClick={logout}>
                        🚪 Cerrar sesión
                    </button>
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: { display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', background:'#0a0a0f' },
    card:      { background:'#1a1a2e', borderRadius:16, padding:40, width:380, boxShadow:'0 8px 32px rgba(0,0,0,0.4)', textAlign:'center' },
    title:     { fontSize:40, marginBottom:8 },
    welcome:   { color:'#aaa', marginBottom:28, fontSize:16 },
    menu:      { display:'flex', flexDirection:'column', gap:12 },
    btn:       { color:'#fff', fontSize:16, padding:'14px 20px', borderRadius:10 },
};