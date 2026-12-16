const pedidosService = require('../services/pedidos');

async function metodosPago(req, res) {
  res.json(await pedidosService.metodosPago());
}

async function crear(req, res) {
  res.status(201).json(await pedidosService.crear(req.user.id_usuario, req.body));
}

module.exports = { metodosPago, crear };
