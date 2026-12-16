const { Router } = require('express');
const ctrl = require('../controllers/reportes.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

const router = Router();

// Informe de ventas filtrado por fechas (HU 09): solo admin
router.get('/ventas', verifyToken, requireRole('admin'), ctrl.ventas);

module.exports = router;
