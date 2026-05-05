export default function Loader({ text = 'Cargando...' }) {
  return (
    <div style={styles.container}>
      <div style={styles.spinner} />
      <p style={styles.text}>{text}</p>
    </div>
  );
}

const styles = {
  container: {
    display:        'flex',
    flexDirection:  'column',
    alignItems:     'center',
    justifyContent: 'center',
    padding:        '60px 20px',
    gap:            16,
  },
  spinner: {
    width:        40,
    height:       40,
    border:       '4px solid #2a2a3e',
    borderTop:    '4px solid #6c63ff',
    borderRadius: '50%',
    animation:    'spin 0.8s linear infinite',
  },
  text: {
    color:    '#888899',
    fontSize: 14,
  },
};

// Inyectar keyframe de animación una sola vez en el documento
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
  document.head.appendChild(styleEl);
}