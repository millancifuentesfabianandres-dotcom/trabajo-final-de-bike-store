const dashboardService = require('../services/dashboard');

async function resumen(req, res) {
  res.json(await dashboardService.resumen());
}

module.exports = { resumen };
