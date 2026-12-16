const { pool } = require('../config/db');
const HttpError = require('../utils/httpError');

async function listar() {
  const [rows] = await pool.query(`
    SELECT c.id_categoria, c.nombre, c.descripcion, COUNT(p.id_producto) AS total_productos
    FROM categorias c
    LEFT JOIN productos p ON p.id_categoria = c.id_categoria
    GROUP BY c.id_categoria, c.nombre, c.descripcion
    ORDER BY c.nombre`);
  return rows;
}

async function obtener(id) {
  const [rows] = await pool.query(
    'SELECT id_categoria, nombre, descripcion FROM categorias WHERE id_categoria = ?',
    [id]
  );
  if (!rows[0]) throw new HttpError(404, 'Categoría no encontrada');
  return rows[0];
}

async function validarNombre(nombre, idExcluir = 0) {
  const [rows] = await pool.query(
    'SELECT 1 FROM categorias WHERE nombre = ? AND id_categoria <> ?',
    [nombre, idExcluir]
  );
  if (rows.length) {
    throw new HttpError(409, 'Revisa los datos del formulario', { nombre: 'Ya existe una categoría con ese nombre' });
  }
}

async function crear({ nombre, descripcion }) {
  await validarNombre(nombre);
  const [result] = await pool.query(
    'INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)',
    [nombre, descripcion]
  );
  return obtener(result.insertId);
}

async function actualizar(id, { nombre, descripcion }) {
  await obtener(id);
  await validarNombre(nombre, id);
  await pool.query(
    'UPDATE categorias SET nombre = ?, descripcion = ? WHERE id_categoria = ?',
    [nombre, descripcion, id]
  );
  return obtener(id);
}

async function eliminar(id) {
  await obtener(id);
  const [[{ total }]] = await pool.query(
    'SELECT COUNT(*) AS total FROM productos WHERE id_categoria = ?',
    [id]
  );
  if (total > 0) {
    throw new HttpError(409, `No se puede eliminar: la categoría tiene ${total} producto(s).`);
  }
  await pool.query('DELETE FROM categorias WHERE id_categoria = ?', [id]);
}

module.exports = { listar, crear, actualizar, eliminar };
