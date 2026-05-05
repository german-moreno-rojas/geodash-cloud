import { Link, useLocation } from 'react-router-dom';
import { logout }            from '../services/authService.js';
import useAuth               from '../hooks/useAuth.js';

export default function Navbar() {
  const { username, coins } = useAuth();
  const location            = useLocation();

  const links = [
    { to: '/',        label: '🏠 Menú'   },
    { to: '/ranking', label: '🏆 Ranking' },
    { to: '/shop',    label: '🛍️ Tienda' },
  ];

  return (
    <nav style={styles.nav}>
      <span style={styles.logo}>🟡 GeoDash</span>

      <div style={styles.links}>
        {links.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            style={{
              ...styles.link,
              ...(location.pathname === to ? styles.active : {})
            }}
          >
            {label}
          </Link>
        ))}
      </div>

      <div style={styles.right}>
        <span style={styles.coins}>🟡 {coins}</span>
        <span style={styles.user}>👤 {username}</span>
        <button style={styles.btn} onClick={logout}>Salir</button>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'space-between',
    padding:        '12px 24px',
    background:     '#12122a',
    borderBottom:   '1px solid #2a2a3e',
    position:       'sticky',
    top:            0,
    zIndex:         100,
  },
  logo:  { fontSize: 18, fontWeight: 700 },
  links: { display: 'flex', gap: 8 },
  link: {
    padding:      '6px 14px',
    borderRadius: 8,
    fontSize:     14,
    fontWeight:   500,
    color:        '#aaa',
    transition:   'background 0.15s, color 0.15s',
  },
  active: {
    background: '#1e1e3a',
    color:      '#ffffff',
  },
  right: { display: 'flex', alignItems: 'center', gap: 12 },
  coins: { fontSize: 14, fontWeight: 700, color: '#f4a261' },
  user:  { fontSize: 14, color: '#aaa' },
  btn: {
    background:   '#2a2a3e',
    color:        '#fff',
    fontSize:     13,
    padding:      '6px 14px',
    borderRadius: 8,
  },
};