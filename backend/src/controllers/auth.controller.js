const authService = require('../services/auth');

async function login(req, res) {
  const { email, password } = req.body;
  res.json(await authService.login(email, password));
}

async function registro(req, res) {
  res.status(201).json(await authService.registrar(req.body));
}

module.exports = { login, registro };
