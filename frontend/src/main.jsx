import React    from 'react';
import ReactDOM  from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import LoginPage    from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import MenuPage     from './pages/MenuPage.jsx';
import GamePage     from './pages/GamePage.jsx';
import RankingPage  from './pages/RankingPage.jsx';
import ShopPage     from './pages/ShopPage.jsx';

import ProtectedRoute from './components/ProtectedRoute.jsx';

import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      {/* Rutas públicas */}
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Rutas protegidas — redirige a /login si no hay token */}
      <Route path="/" element={
        <ProtectedRoute><MenuPage /></ProtectedRoute>
      } />
      <Route path="/game" element={
        <ProtectedRoute><GamePage /></ProtectedRoute>
      } />
      <Route path="/ranking" element={
        <ProtectedRoute><RankingPage /></ProtectedRoute>
      } />
      <Route path="/shop" element={
        <ProtectedRoute><ShopPage /></ProtectedRoute>
      } />

      {/* Cualquier ruta desconocida → menú */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);