const { Router } = require('express');
const ctrl = require('../controllers/productos.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');
const { validateBody, validateId } = require('../middlewares/validate.middleware');

const router = Router();

const productoRules = {
  nombre: { type: 'string', required: true, min: 3, max: 120 },
  descripcion: { type: 'string', max: 2000 },
  id_categoria: { type: 'int', required: true, min: 1 },
  precio: { type: 'number', required: true, min: 1 },
  stock: { type: 'int', required: true, min: 0 },
  imagen_url: { type: 'imagen', max: 65000 },
  activo: { type: 'boolean', default: true },
};

// Administrar productos (HU 06): solo admin
router.use(verifyToken, requireRole('admin'));

router.get('/', ctrl.listar);
router.post('/', validateBody(productoRules), ctrl.crear);
router.put('/:id', validateId, validateBody(productoRules), ctrl.actualizar);
router.delete('/:id', validateId, ctrl.eliminar);

module.exports = router;
