const usuariosService = require('../services/usuarios');

async function listar(req, res) {
  res.json(await usuariosService.listar(req.query));
}

async function listarRoles(req, res) {
  res.json(await usuariosService.listarRoles());
}

async function crear(req, res) {
  res.status(201).json(await usuariosService.crear(req.body));
}

async function actualizar(req, res) {
  res.json(await usuariosService.actualizar(Number(req.params.id), req.body, req.user));
}

module.exports = { listar, listarRoles, crear, actualizar };
