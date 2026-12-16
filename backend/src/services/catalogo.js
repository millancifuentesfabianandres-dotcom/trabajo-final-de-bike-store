const { pool } = require('../config/db');

/**
 * Catálogo público de la tienda (HU 01): solo muestra lo que está visible.
 * No necesita iniciar sesión.
 */

/** Productos activos. Filtros opcionales: q (nombre) y categoria (id). */
async function productos({ q, categoria } = {}) {
  let sql = `
    SELECT p.id_producto, p.nombre, p.descripcion, p.precio, p.stock, p.imagen_url,
           p.id_categoria, c.nombre AS categoria
    FROM productos p
    JOIN categorias c ON c.id_categoria = p.id_categoria
    WHERE p.activo = 1`;
  const params = [];

  if (q) {
    sql += ' AND p.nombre LIKE ?';
    params.push(`%${q}%`);
  }
  if (categoria) {
    sql += ' AND p.id_categoria = ?';
    params.push(categoria);
  }

  const [rows] = await pool.query(`${sql} ORDER BY p.id_producto`, params);
  return rows;
}

/** Categorías que tienen productos visibles, con la foto de uno de ellos. */
async function categorias() {
  const [rows] = await pool.query(`
    SELECT c.id_categoria, c.nombre, COUNT(*) AS total_productos,
           (SELECT p2.imagen_url FROM productos p2
             WHERE p2.id_categoria = c.id_categoria AND p2.activo = 1 AND p2.imagen_url IS NOT NULL
             ORDER BY p2.id_producto LIMIT 1) AS imagen_url
    FROM categorias c
    JOIN productos p ON p.id_categoria = c.id_categoria AND p.activo = 1
    GROUP BY c.id_categoria, c.nombre
    ORDER BY c.id_categoria`);
  return rows;
}

module.exports = { productos, categorias };
