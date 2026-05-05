// =============================================================================
//  GEODASH — frontend/src/pages/LoginPage.jsx
// =============================================================================

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost/api';

export default function LoginPage() {
    const [form, setForm]   = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const navigate          = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const { data } = await axios.post(`${API}/auth/login`, form);
            localStorage.setItem('token',    data.token);
            localStorage.setItem('userId',   data.user.id);
            localStorage.setItem('username', data.user.username);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Error al iniciar sesión');
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>🟡 GeoDash</h1>
                <h2 style={styles.subtitle}>Iniciar sesión</h2>
                {error && <p style={styles.error}>{error}</p>}
                <form onSubmit={handleSubmit} style={styles.form}>
                    <input placeholder="Usuario" value={form.username}
                        onChange={e => setForm({...form, username: e.target.value})} required />
                    <input placeholder="Contraseña" type="password" value={form.password}
                        onChange={e => setForm({...form, password: e.target.value})} required />
                    <button type="submit" style={styles.btn}>Entrar</button>
                </form>
                <p style={styles.link}>¿No tienes cuenta? <Link to="/register" style={{color:'#6c63ff'}}>Regístrate</Link></p>
            </div>
        </div>
    );
}

const styles = {
    container: { display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', background:'#0a0a0f' },
    card:      { background:'#1a1a2e', borderRadius:16, padding:40, width:360, boxShadow:'0 8px 32px rgba(0,0,0,0.4)' },
    title:     { fontSize:32, textAlign:'center', marginBottom:4 },
    subtitle:  { fontSize:18, textAlign:'center', color:'#aaa', marginBottom:24 },
    form:      { display:'flex', flexDirection:'column', gap:12 },
    btn:       { background:'#6c63ff', color:'#fff', marginTop:8 },
    error:     { background:'#3d1a1a', color:'#ff6b6b', padding:'10px 14px', borderRadius:8, marginBottom:12, fontSize:14 },
    link:      { textAlign:'center', marginTop:16, color:'#aaa', fontSize:14 }
};