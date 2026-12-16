const { pool } = require('../config/db');

async function resumen() {
  const [[totales]] = await pool.query(`
    SELECT
      (SELECT COALESCE(SUM(t.total), 0)
         FROM v_pedidos_totales t
         JOIN pedidos p        ON p.id_pedido = t.id_pedido
         JOIN estados_pedido e ON e.id_estado = p.id_estado
        WHERE e.es_venta = 1)                               AS ventas,
      (SELECT COUNT(*) FROM pedidos)                        AS pedidos,
      (SELECT COUNT(*) FROM usuarios u
         JOIN roles r ON r.id_rol = u.id_rol
        WHERE r.nombre = 'cliente')                         AS clientes,
      (SELECT COUNT(*) FROM productos WHERE activo = 1)     AS productos`);

  const [ultimosPedidos] = await pool.query(`
    SELECT p.id_pedido, p.fecha_pedido, CONCAT(u.nombres, ' ', u.apellidos) AS cliente,
           e.nombre AS estado, t.total
    FROM pedidos p
    JOIN usuarios u          ON u.id_usuario = p.id_usuario
    JOIN estados_pedido e    ON e.id_estado = p.id_estado
    JOIN v_pedidos_totales t ON t.id_pedido = p.id_pedido
    ORDER BY p.fecha_pedido DESC
    LIMIT 5`);

  const [pocoStock] = await pool.query(`
    SELECT nombre, stock
    FROM productos
    WHERE activo = 1 AND stock <= 5
    ORDER BY stock
    LIMIT 5`);

  return { totales, ultimosPedidos, pocoStock };
}

module.exports = { resumen };
