const categoriasService = require('../services/categorias');

async function listar(req, res) {
  res.json(await categoriasService.listar());
}

async function crear(req, res) {
  res.status(201).json(await categoriasService.crear(req.body));
}

async function actualizar(req, res) {
  res.json(await categoriasService.actualizar(Number(req.params.id), req.body));
}

async function eliminar(req, res) {
  await categoriasService.eliminar(Number(req.params.id));
  res.status(204).end();
}

module.exports = { listar, crear, actualizar, eliminar };
