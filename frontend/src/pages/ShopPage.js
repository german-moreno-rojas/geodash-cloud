// =============================================================================
//  GEODASH — frontend/src/pages/ShopPage.jsx
//  Tienda de skins + sistema de apuestas con dado
// =============================================================================

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API   = import.meta.env.VITE_API_URL || 'http://localhost/api';
const token = () => localStorage.getItem('token');

export default function ShopPage() {
    const [skins,      setSkins]      = useState([]);
    const [coins,      setCoins]      = useState(0);
    const [betAmount,  setBetAmount]  = useState(10);
    const [betResult,  setBetResult]  = useState(null);
    const [message,    setMessage]    = useState('');
    const navigate                    = useNavigate();

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            const [skinsRes, profileRes] = await Promise.all([
                axios.get(`${API}/shop/skins`,  { headers: { Authorization: `Bearer ${token()}` } }),
                axios.get(`${API}/user/me`,      { headers: { Authorization: `Bearer ${token()}` } }),
            ]);
            setSkins(skinsRes.data);
            setCoins(profileRes.data.coins);
        } catch (err) { console.error(err); }
    };

    const buySkin = async (skinId) => {
        try {
            const { data } = await axios.post(`${API}/shop/skins/buy/${skinId}`, {},
                { headers: { Authorization: `Bearer ${token()}` } });
            setCoins(data.new_coins);
            setMessage(`✅ Compraste: ${data.skin.name}`);
            loadData();
        } catch (err) { setMessage(`❌ ${err.response?.data?.error}`); }
    };

    const equipSkin = async (skinId) => {
        await axios.post(`${API}/shop/skins/equip/${skinId}`, {},
            { headers: { Authorization: `Bearer ${token()}` } });
        setMessage('✅ Skin equipada');
        loadData();
    };

    const rollDice = async () => {
        try {
            const { data } = await axios.post(`${API}/bets`, { amount: betAmount },
                { headers: { Authorization: `Bearer ${token()}` } });
            setBetResult(data);
            setCoins(data.coins_after);
        } catch (err) { setMessage(`❌ ${err.response?.data?.error}`); }
    };

    const rarityColor = { common:'#aaa', rare:'#00b4d8', epic:'#a855f7', legendary:'#f4a261' };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <button onClick={() => navigate('/')} style={styles.back}>← Volver</button>
                <div style={styles.header}>
                    <h1 style={styles.title}>🛍️ Tienda</h1>
                    <span style={styles.coins}>🟡 {coins} monedas</span>
                </div>

                {message && <p style={styles.msg}>{message}</p>}

                {/* SKINS */}
                <h2 style={styles.sectionTitle}>Skins disponibles</h2>
                <div style={styles.grid}>
                    {skins.map(s => (
                        <div key={s.id} style={styles.skinCard}>
                            <div style={styles.skinImg}>🟦</div>
                            <p style={styles.skinName}>{s.name}</p>
                            <p style={{color: rarityColor[s.rarity] || '#aaa', fontSize:12}}>{s.rarity}</p>
                            <p style={styles.skinPrice}>🟡 {s.price}</p>
                            {s.owned
                                ? <button style={{...styles.btn, background: s.equipped ? '#2a9d8f' : '#444'}}
                                    onClick={() => !s.equipped && equipSkin(s.id)}>
                                    {s.equipped ? '✓ Equipada' : 'Equipar'}
                                  </button>
                                : <button style={{...styles.btn, background:'#6c63ff'}}
                                    onClick={() => buySkin(s.id)}>
                                    Comprar
                                  </button>
                            }
                        </div>
                    ))}
                </div>

                {/* SISTEMA DE APUESTAS */}
                <h2 style={{...styles.sectionTitle, marginTop:32}}>🎲 Tirada de dado</h2>
                <p style={styles.betDesc}>Tira un dado (1–6). Si tu número es mayor al de la casa, ¡ganas el doble!</p>

                <div style={styles.betControls}>
                    <input type="number" min="1" max={coins} value={betAmount}
                        onChange={e => setBetAmount(parseInt(e.target.value) || 1)}
                        style={{...styles.betInput}} placeholder="Monedas a apostar" />
                    <button style={{...styles.btn, background:'#e63946'}} onClick={rollDice}>
                        🎲 Apostar {betAmount} monedas
                    </button>
                </div>

                {betResult && (
                    <div style={{...styles.betResult, background: betResult.won ? '#0d3322' : '#3d1a1a'}}>
                        <p>Tu dado: <strong style={{fontSize:20}}>🎲 {betResult.player_dice}</strong></p>
                        <p>Casa:    <strong style={{fontSize:20}}>🎲 {betResult.house_dice}</strong></p>
                        <p style={{fontSize:18, marginTop:8, color: betResult.won ? '#2a9d8f' : '#e63946'}}>
                            {betResult.won ? `✅ ¡Ganaste ${betResult.amount} monedas!` : `❌ Perdiste ${betResult.amount} monedas`}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

const styles = {
    container:    { display:'flex', justifyContent:'center', minHeight:'100vh', background:'#0a0a0f', padding:20 },
    card:         { background:'#1a1a2e', borderRadius:16, padding:32, width:'100%', maxWidth:600 },
    back:         { background:'transparent', color:'#aaa', fontSize:14, padding:'6px 0', marginBottom:12 },
    header:       { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 },
    title:        { fontSize:28 },
    coins:        { background:'#2a2040', padding:'8px 16px', borderRadius:20, fontSize:15, fontWeight:700 },
    sectionTitle: { fontSize:18, marginBottom:14, color:'#ccc' },
    grid:         { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(130px, 1fr))', gap:12 },
    skinCard:     { background:'#0e0e1f', borderRadius:12, padding:12, textAlign:'center' },
    skinImg:      { fontSize:36, marginBottom:6 },
    skinName:     { fontWeight:600, fontSize:14, marginBottom:2 },
    skinPrice:    { color:'#f4a261', fontSize:13, margin:'4px 0 8px' },
    btn:          { color:'#fff', fontSize:12, padding:'7px 12px', borderRadius:8, width:'100%' },
    msg:          { background:'#1e1e30', padding:'10px 14px', borderRadius:8, marginBottom:16, fontSize:14 },
    betDesc:      { color:'#aaa', fontSize:14, marginBottom:14 },
    betControls:  { display:'flex', gap:12, alignItems:'center', marginBottom:14, flexWrap:'wrap' },
    betInput:     { maxWidth:180, background:'#0e0e1f', border:'1.5px solid #333', color:'#fff', borderRadius:8, padding:'10px 14px' },
    betResult:    { borderRadius:12, padding:16, textAlign:'center', lineHeight:2 },
};