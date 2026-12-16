const { Router } = require('express');
const ctrl = require('../controllers/pedidos.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');
const { validateBody } = require('../middlewares/validate.middleware');

const router = Router();

const pedidoRules = {
  direccion_envio: { type: 'string', required: true, min: 5, max: 200 },
  ciudad: {
    type: 'string', required: true, min: 3, max: 80,
    pattern: /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ .-]+$/, patternMessage: 'Solo puede tener letras',
  },
  id_metodo: { type: 'int', required: true, min: 1 },
  items: { type: 'lista', required: true, max: 50 }, // [{ id_producto, cantidad }]
};

// Compras y pagos simulados (HU 05): hay que iniciar sesión como cliente
router.use(verifyToken, requireRole('cliente'));

router.get('/metodos-pago', ctrl.metodosPago);
router.post('/', validateBody(pedidoRules), ctrl.crear);

module.exports = router;
