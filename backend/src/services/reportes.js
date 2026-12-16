const { pool } = require('../config/db');
const HttpError = require('../utils/httpError');

const FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Informe de ventas: pedidos pagados, enviados o entregados entre dos fechas (opcionales). */
async function ventas({ desde, hasta } = {}) {
  if ((desde && !FECHA.test(desde)) || (hasta && !FECHA.test(hasta))) {
    throw new HttpError(400, 'Las fechas deben tener el formato AAAA-MM-DD');
  }
  if (desde && hasta && desde > hasta) {
    throw new HttpError(400, 'La fecha "desde" no puede ser mayor que la fecha "hasta"');
  }

  let sql = `
    SELECT p.id_pedido, p.fecha_pedido, CONCAT(u.nombres, ' ', u.apellidos) AS cliente,
           e.nombre AS estado, t.total,
           (SELECT GROUP_CONCAT(CONCAT(d.cantidad, ' x ', pr.nombre) SEPARATOR ', ')
              FROM detalle_pedido d
              JOIN productos pr ON pr.id_producto = d.id_producto
             WHERE d.id_pedido = p.id_pedido) AS productos
    FROM pedidos p
    JOIN usuarios u          ON u.id_usuario = p.id_usuario
    JOIN estados_pedido e    ON e.id_estado = p.id_estado
    JOIN v_pedidos_totales t ON t.id_pedido = p.id_pedido
    WHERE e.es_venta = 1`;
  const params = [];

  if (desde) {
    sql += ' AND DATE(p.fecha_pedido) >= ?';
    params.push(desde);
  }
  if (hasta) {
    sql += ' AND DATE(p.fecha_pedido) <= ?';
    params.push(hasta);
  }

  const [pedidos] = await pool.query(`${sql} ORDER BY p.fecha_pedido DESC`, params);
  const total = pedidos.reduce((suma, pedido) => suma + pedido.total, 0);
  return { pedidos, cantidad: pedidos.length, total };
}

module.exports = { ventas };
