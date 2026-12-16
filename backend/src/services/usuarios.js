const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const HttpError = require('../utils/httpError');

const SELECT_USUARIO = `
  SELECT u.id_usuario, u.nombres, u.apellidos, u.email, u.telefono, u.activo,
         u.id_rol, r.nombre AS rol
  FROM usuarios u
  JOIN roles r ON r.id_rol = u.id_rol`;

/** Filtro opcional: q (nombre o correo) */
async function listar({ q } = {}) {
  let sql = `${SELECT_USUARIO} WHERE 1 = 1`;
  const params = [];

  if (q) {
    sql += " AND (CONCAT(u.nombres, ' ', u.apellidos) LIKE ? OR u.email LIKE ?)";
    params.push(`%${q}%`, `%${q}%`);
  }

  const [rows] = await pool.query(`${sql} ORDER BY u.id_usuario DESC`, params);
  return rows;
}

async function obtener(id) {
  const [rows] = await pool.query(`${SELECT_USUARIO} WHERE u.id_usuario = ?`, [id]);
  if (!rows[0]) throw new HttpError(404, 'Usuario no encontrado');
  return rows[0];
}

async function listarRoles() {
  const [rows] = await pool.query('SELECT id_rol, nombre FROM roles ORDER BY id_rol');
  return rows;
}

/** El correo no se puede repetir y el rol debe existir. */
async function validarDatos({ email, id_rol }, idExcluir = 0) {
  const [emails] = await pool.query(
    'SELECT 1 FROM usuarios WHERE email = ? AND id_usuario <> ?',
    [email, idExcluir]
  );
  if (emails.length) {
    throw new HttpError(409, 'Revisa los datos del formulario', { email: 'Ya existe una cuenta con este correo' });
  }

  const [roles] = await pool.query('SELECT 1 FROM roles WHERE id_rol = ?', [id_rol]);
  if (!roles.length) {
    throw new HttpError(400, 'Revisa los datos del formulario', { id_rol: 'El rol no existe' });
  }
}

async function crear(data) {
  await validarDatos(data);
  const hash = await bcrypt.hash(data.password, 10);
  const [result] = await pool.query(
    `INSERT INTO usuarios (id_rol, nombres, apellidos, email, telefono, password_hash, activo)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [data.id_rol, data.nombres, data.apellidos, data.email, data.telefono, hash, data.activo]
  );
  return obtener(result.insertId);
}

/** La contraseña es opcional al editar: si viene vacía se deja la actual. */
async function actualizar(id, data, usuarioActual) {
  const actual = await obtener(id);
  await validarDatos(data, id);

  // Un admin no puede quitarse el rol ni desactivarse a sí mismo
  if (id === usuarioActual.id_usuario) {
    if (data.id_rol !== actual.id_rol) throw new HttpError(400, 'No puedes cambiar tu propio rol');
    if (!data.activo) throw new HttpError(400, 'No puedes desactivar tu propia cuenta');
  }

  await pool.query(
    `UPDATE usuarios SET id_rol = ?, nombres = ?, apellidos = ?, email = ?, telefono = ?, activo = ?
     WHERE id_usuario = ?`,
    [data.id_rol, data.nombres, data.apellidos, data.email, data.telefono, data.activo, id]
  );

  if (data.password) {
    const hash = await bcrypt.hash(data.password, 10);
    await pool.query('UPDATE usuarios SET password_hash = ? WHERE id_usuario = ?', [hash, id]);
  }
  return obtener(id);
}

module.exports = { listar, listarRoles, crear, actualizar };
