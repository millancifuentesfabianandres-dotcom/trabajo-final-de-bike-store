const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const HttpError = require('../utils/httpError');
const usuariosService = require('./usuarios');

const CAMPOS_USUARIO = `
  u.id_usuario, u.nombres, u.apellidos, u.email, u.telefono, u.activo, r.nombre AS rol`;

/** Genera el token JWT y devuelve lo que el frontend guarda como sesión. */
function crearSesion(usuario) {
  const token = jwt.sign(
    { id: usuario.id_usuario, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
  return { token, usuario };
}

async function login(email, password) {
  const [rows] = await pool.query(
    `SELECT ${CAMPOS_USUARIO}, u.password_hash
     FROM usuarios u
     JOIN roles r ON r.id_rol = u.id_rol
     WHERE u.email = ?`,
    [email]
  );
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new HttpError(401, 'Correo o contraseña incorrectos');
  }
  if (!user.activo) {
    throw new HttpError(403, 'Tu cuenta está desactivada. Contacta al administrador');
  }

  delete user.password_hash;
  return crearSesion(user);
}

/** Registrar cuenta (HU 03): siempre crea un cliente y deja la sesión iniciada. */
async function registrar(data) {
  const [roles] = await pool.query("SELECT id_rol FROM roles WHERE nombre = 'cliente'");
  const nuevo = await usuariosService.crear({ ...data, id_rol: roles[0].id_rol, activo: true });
  return crearSesion(await getSessionUser(nuevo.id_usuario));
}

async function getSessionUser(id) {
  const [rows] = await pool.query(
    `SELECT ${CAMPOS_USUARIO}
     FROM usuarios u
     JOIN roles r ON r.id_rol = u.id_rol
     WHERE u.id_usuario = ?`,
    [id]
  );
  return rows[0] || null;
}

module.exports = { login, registrar, getSessionUser };
