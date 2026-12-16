const catalogoService = require('../services/catalogo');

async function productos(req, res) {
  res.json(await catalogoService.productos(req.query));
}

async function categorias(req, res) {
  res.json(await catalogoService.categorias());
}

module.exports = { productos, categorias };
