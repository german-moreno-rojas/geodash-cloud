// =============================================================================
//  GEODASH — frontend/src/main.jsx
//  Punto de entrada de React — define rutas de la app
// =============================================================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import LoginPage    from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import GamePage     from './pages/GamePage';
import RankingPage  from './pages/RankingPage';
import ShopPage     from './pages/ShopPage';
import MenuPage     from './pages/MenuPage';

import './index.css';

// Guarda de ruta — redirige a /login si no hay token
function PrivateRoute({ children }) {
    const token = localStorage.getItem('token');
    return token ? children : <Navigate to="/login" replace />;
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <Routes>
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/"         element={<PrivateRoute><MenuPage /></PrivateRoute>} />
            <Route path="/game"     element={<PrivateRoute><GamePage /></PrivateRoute>} />
            <Route path="/ranking"  element={<PrivateRoute><RankingPage /></PrivateRoute>} />
            <Route path="/shop"     element={<PrivateRoute><ShopPage /></PrivateRoute>} />
            <Route path="*"         element={<Navigate to="/" replace />} />
        </Routes>
    </BrowserRouter>
);