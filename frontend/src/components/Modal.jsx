import { useEffect } from 'react';

export default function Modal({ title, children, onClose, visible = true }) {
  // Cerrar con tecla Escape
  useEffect(() => {
    if (!visible) return;
    const handleKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={styles.header}>
          <h2 style={styles.title}>{title}</h2>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* Contenido */}
        <div style={styles.body}>
          {children}
        </div>

      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position:        'fixed',
    inset:           0,
    background:      'rgba(0, 0, 0, 0.7)',
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'center',
    zIndex:          200,
    backdropFilter:  'blur(4px)',
  },
  modal: {
    background:   '#1a1a2e',
    borderRadius: 16,
    padding:      28,
    width:        '100%',
    maxWidth:     440,
    boxShadow:    '0 16px 48px rgba(0,0,0,0.5)',
    border:       '1px solid #2a2a3e',
  },
  header: {
    display:        'flex',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginBottom:   20,
  },
  title: {
    fontSize:   18,
    fontWeight: 600,
    color:      '#ffffff',
  },
  closeBtn: {
    background:   'transparent',
    color:        '#888899',
    fontSize:     16,
    padding:      '4px 8px',
    borderRadius: 6,
  },
  body: {
    color: '#ccccdd',
  },
};