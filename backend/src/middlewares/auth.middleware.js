const jwt = require('jsonwebtoken');
const HttpError = require('../utils/httpError');
const authService = require('../services/auth');

/**
 * Verifica el token JWT (header Authorization: Bearer <token>)
 * y que el usuario siga activo. Deja el usuario en req.user.
 */
async function verifyToken(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) {
    throw new HttpError(401, 'Debes iniciar sesión');
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Tu sesión expiró, inicia sesión de nuevo');
  }

  const user = await authService.getSessionUser(payload.id);
  if (!user || !user.activo) {
    throw new HttpError(401, 'Tu cuenta no está activa');
  }

  req.user = user;
  next();
}

/** Permite el paso solo a los roles indicados. Usar después de verifyToken. */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.rol)) {
      return next(new HttpError(403, 'No tienes permisos para esta acción'));
    }
    next();
  };
}

module.exports = { verifyToken, requireRole };
