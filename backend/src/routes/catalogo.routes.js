const { Router } = require('express');
const ctrl = require('../controllers/catalogo.controller');

const router = Router();

// Consultar catálogo (HU 01): público, sin iniciar sesión
router.get('/productos', ctrl.productos);
router.get('/categorias', ctrl.categorias);

module.exports = router;
