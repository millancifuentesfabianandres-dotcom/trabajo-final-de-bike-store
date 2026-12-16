const { Router } = require('express');
const ctrl = require('../controllers/categorias.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');
const { validateBody, validateId } = require('../middlewares/validate.middleware');

const router = Router();

const categoriaRules = {
  nombre: { type: 'string', required: true, min: 2, max: 60 },
  descripcion: { type: 'string', max: 255 },
};

router.use(verifyToken, requireRole('admin'));

router.get('/', ctrl.listar);
router.post('/', validateBody(categoriaRules), ctrl.crear);
router.put('/:id', validateId, validateBody(categoriaRules), ctrl.actualizar);
router.delete('/:id', validateId, ctrl.eliminar);

module.exports = router;
