const HttpError = require('../utils/httpError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Link normal (http/https) o imagen copiada del navegador (data:image/...;base64,...)
const IMAGEN_RE = /^(https?:\/\/\S+|data:image\/[\w.+-]+;base64,[\w+/=]+)$/i;

/**
 * Valida un valor ya presente según su regla.
 * Devuelve { value } limpio o { error }.
 */
function check(value, rule) {
  switch (rule.type) {
    case 'number':
    case 'int': {
      const num = Number(value);
      if (typeof value === 'boolean' || !Number.isFinite(num)) return { error: 'Debe ser un número' };
      if (rule.type === 'int' && !Number.isInteger(num)) return { error: 'Debe ser un número entero' };
      if (rule.min !== undefined && num < rule.min) return { error: `Debe ser mayor o igual a ${rule.min}` };
      if (rule.max !== undefined && num > rule.max) return { error: `Debe ser menor o igual a ${rule.max}` };
      return { value: num };
    }

    case 'boolean':
      if ([true, 1, '1', 'true'].includes(value)) return { value: true };
      if ([false, 0, '0', 'false'].includes(value)) return { value: false };
      return { error: 'Debe ser verdadero o falso' };

    case 'imagen':
      if (typeof value !== 'string' || !IMAGEN_RE.test(value)) {
        return { error: 'Pega el link de una imagen (clic derecho en la imagen > "Copiar dirección de imagen")' };
      }
      if (value.length > rule.max) return { error: 'La imagen es muy pesada, prueba con otra' };
      return { value };

    // Lista (array) con al menos un elemento. Cada elemento lo revisa el service.
    case 'lista':
      if (!Array.isArray(value) || value.length === 0) return { error: 'Debe tener al menos un elemento' };
      if (rule.max && value.length > rule.max) return { error: `Máximo ${rule.max} elementos` };
      return { value };

    // string, email, password
    default: {
      if (typeof value !== 'string') return { error: 'Debe ser texto' };
      if (rule.min && value.length < rule.min) return { error: `Debe tener al menos ${rule.min} caracteres` };
      if (rule.max && value.length > rule.max) return { error: `Debe tener máximo ${rule.max} caracteres` };
      if (rule.type === 'email' && !EMAIL_RE.test(value)) return { error: 'Ingresa un correo válido' };
      if (rule.type === 'password' && !(/[A-Za-z]/.test(value) && /\d/.test(value))) {
        return { error: 'Debe tener al menos una letra y un número' };
      }
      if (rule.pattern && !rule.pattern.test(value)) return { error: rule.patternMessage };
      return { value: rule.type === 'email' ? value.toLowerCase() : value };
    }
  }
}

/**
 * Valida y limpia req.body con un objeto de reglas:
 *   { campo: { type, required, min, max, pattern, patternMessage, default } }
 * Solo deja pasar los campos definidos en las reglas.
 */
function validateBody(rules) {
  return (req, res, next) => {
    const body = req.body || {};
    const errors = {};
    const data = {};

    for (const [field, rule] of Object.entries(rules)) {
      let value = body[field];
      if (typeof value === 'string') value = value.trim();

      if (value === undefined || value === null || value === '') {
        if (rule.required) errors[field] = 'Este campo es obligatorio';
        else data[field] = rule.default ?? null;
        continue;
      }

      const result = check(value, rule);
      if (result.error) errors[field] = result.error;
      else data[field] = result.value;
    }

    if (Object.keys(errors).length > 0) {
      return next(new HttpError(400, 'Revisa los datos del formulario', errors));
    }

    req.body = data;
    next();
  };
}

/** Verifica que :id sea un entero positivo. */
function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return next(new HttpError(400, 'El id debe ser un número entero positivo'));
  }
  next();
}

module.exports = { validateBody, validateId };
