const productosService = require('../services/productos');

async function listar(req, res) {
  res.json(await productosService.listar(req.query));
}

async function crear(req, res) {
  res.status(201).json(await productosService.crear(req.body));
}

async function actualizar(req, res) {
  res.json(await productosService.actualizar(Number(req.params.id), req.body));
}

async function eliminar(req, res) {
  await productosService.eliminar(Number(req.params.id));
  res.status(204).end();
}

module.exports = { listar, crear, actualizar, eliminar };
