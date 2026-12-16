const { Router } = require('express');
const ctrl = require('../controllers/usuarios.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');
const { validateBody, validateId } = require('../middlewares/validate.middleware');

const router = Router();

const NOMBRE = {
  type: 'string', required: true, min: 2, max: 60,
  pattern: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/,
  patternMessage: 'Solo puede tener letras y espacios',
};

const crearRules = {
  nombres: NOMBRE,
  apellidos: NOMBRE,
  email: { type: 'email', required: true, max: 120 },
  telefono: { type: 'string', min: 7, max: 20, pattern: /^[0-9+ -]+$/, patternMessage: 'Solo puede tener números' },
  id_rol: { type: 'int', required: true, min: 1 },
  password: { type: 'password', required: true, min: 8, max: 64 },
  activo: { type: 'boolean', default: true },
};

// Al editar, la contraseña es opcional (vacía = no cambiarla)
const editarRules = { ...crearRules, password: { ...crearRules.password, required: false } };

// Gestionar usuarios, roles y cuentas (HU 07): solo admin
router.use(verifyToken, requireRole('admin'));

router.get('/', ctrl.listar);
router.get('/roles', ctrl.listarRoles);
router.post('/', validateBody(crearRules), ctrl.crear);
router.put('/:id', validateId, validateBody(editarRules), ctrl.actualizar);

module.exports = router;
