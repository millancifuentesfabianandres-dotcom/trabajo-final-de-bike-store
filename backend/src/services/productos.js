const { pool } = require('../config/db');
const HttpError = require('../utils/httpError');

const SELECT_PRODUCTO = `
  SELECT p.id_producto, p.nombre, p.descripcion, p.precio, p.stock, p.imagen_url, p.activo,
         p.id_categoria, c.nombre AS categoria
  FROM productos p
  JOIN categorias c ON c.id_categoria = p.id_categoria`;

/** Filtros opcionales: q (nombre a buscar) y categoria (id) */
async function listar({ q, categoria } = {}) {
  let sql = `${SELECT_PRODUCTO} WHERE 1 = 1`;
  const params = [];

  if (q) {
    sql += ' AND p.nombre LIKE ?';
    params.push(`%${q}%`);
  }
  if (categoria) {
    sql += ' AND p.id_categoria = ?';
    params.push(categoria);
  }

  const [rows] = await pool.query(`${sql} ORDER BY p.id_producto DESC`, params);
  return rows;
}

async function obtener(id) {
  const [rows] = await pool.query(`${SELECT_PRODUCTO} WHERE p.id_producto = ?`, [id]);
  if (!rows[0]) throw new HttpError(404, 'Producto no encontrado');
  return rows[0];
}

async function validarCategoria(idCategoria) {
  const [rows] = await pool.query('SELECT 1 FROM categorias WHERE id_categoria = ?', [idCategoria]);
  if (!rows.length) {
    throw new HttpError(400, 'Revisa los datos del formulario', { id_categoria: 'La categoría no existe' });
  }
}

async function crear(data) {
  await validarCategoria(data.id_categoria);
  const [result] = await pool.query(
    `INSERT INTO productos (nombre, descripcion, id_categoria, precio, stock, imagen_url, activo)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [data.nombre, data.descripcion, data.id_categoria, data.precio, data.stock, data.imagen_url, data.activo]
  );
  return obtener(result.insertId);
}

async function actualizar(id, data) {
  await obtener(id);
  await validarCategoria(data.id_categoria);
  await pool.query(
    `UPDATE productos
     SET nombre = ?, descripcion = ?, id_categoria = ?, precio = ?, stock = ?, imagen_url = ?, activo = ?
     WHERE id_producto = ?`,
    [data.nombre, data.descripcion, data.id_categoria, data.precio, data.stock, data.imagen_url, data.activo, id]
  );
  return obtener(id);
}

async function eliminar(id) {
  await obtener(id);
  const [[{ ventas }]] = await pool.query(
    'SELECT COUNT(*) AS ventas FROM detalle_pedido WHERE id_producto = ?',
    [id]
  );
  if (ventas > 0) {
    throw new HttpError(409, 'No se puede eliminar porque tiene ventas. Puedes ocultarlo desmarcando "Visible en la tienda".');
  }
  await pool.query('DELETE FROM productos WHERE id_producto = ?', [id]);
}

module.exports = { listar, crear, actualizar, eliminar };
