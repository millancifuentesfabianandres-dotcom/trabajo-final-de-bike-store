const reportesService = require('../services/reportes');

async function ventas(req, res) {
  res.json(await reportesService.ventas(req.query));
}

module.exports = { ventas };
