const { Router } = require('express');
const ctrl = require('../controllers/dashboard.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

const router = Router();

// Tablero administrativo (HU 08)
router.get('/', verifyToken, requireRole('admin'), ctrl.resumen);

module.exports = router;
