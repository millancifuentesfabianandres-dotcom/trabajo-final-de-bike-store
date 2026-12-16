const { Router } = require('express');
const ctrl = require('../controllers/auth.controller');
const { validateBody } = require('../middlewares/validate.middleware');

const router = Router();

const NOMBRE = {
  type: 'string', required: true, min: 2, max: 60,
  pattern: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/,
  patternMessage: 'Solo puede tener letras y espacios',
};

const loginRules = {
  email: { type: 'email', required: true, max: 120 },
  password: { type: 'string', required: true, max: 64 },
};

// Registro de clientes (HU 03): el rol NO viene del formulario, siempre es "cliente"
const registroRules = {
  nombres: NOMBRE,
  apellidos: NOMBRE,
  email: { type: 'email', required: true, max: 120 },
  telefono: { type: 'string', min: 7, max: 20, pattern: /^[0-9+ -]+$/, patternMessage: 'Solo puede tener números' },
  password: { type: 'password', required: true, min: 8, max: 64 },
};

router.post('/login', validateBody(loginRules), ctrl.login);
router.post('/registro', validateBody(registroRules), ctrl.registro);

module.exports = router;
