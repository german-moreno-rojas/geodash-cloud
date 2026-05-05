// Valida que los campos requeridos existan y no estén vacíos en req.body
export function validateFields(...fields) {
  return (req, res, next) => {
    const missing = fields.filter(f => {
      const val = req.body[f];
      return val === undefined || val === null || String(val).trim() === '';
    });

    if (missing.length > 0) {
      return res.status(400).json({
        error: `Campos requeridos faltantes: ${missing.join(', ')}`
      });
    }

    next();
  };
}

// Valida que amount sea un número entero positivo
export function validateAmount(req, res, next) {
  const amount = parseInt(req.body.amount);

  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({
      error: 'El monto debe ser un número entero mayor a 0'
    });
  }

  req.body.amount = amount; // normaliza a entero
  next();
}

// Valida que el password tenga mínimo 6 caracteres
export function validatePassword(req, res, next) {
  const { password } = req.body;

  if (!password || password.length < 6) {
    return res.status(400).json({
      error: 'La contraseña debe tener al menos 6 caracteres'
    });
  }

  next();
}