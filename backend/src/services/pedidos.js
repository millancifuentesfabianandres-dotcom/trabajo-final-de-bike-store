const { pool } = require('../config/db');
const HttpError = require('../utils/httpError');

async function metodosPago() {
  const [rows] = await pool.query('SELECT id_metodo, nombre FROM metodos_pago ORDER BY id_metodo');
  return rows;
}

/**
 * Revisa los productos que llegan del carrito: [{ id_producto, cantidad }]
 * y junta los repetidos. No confía en precios ni nombres del navegador.
 */
function limpiarItems(items) {
  const cantidades = new Map();

  for (const item of items) {
    const id = Number(item?.id_producto);
    const cantidad = Number(item?.cantidad);
    if (!Number.isInteger(id) || id <= 0 || !Number.isInteger(cantidad) || cantidad <= 0) {
      throw new HttpError(400, 'El carrito tiene datos inválidos');
    }
    cantidades.set(id, (cantidades.get(id) || 0) + cantidad);
  }

  for (const cantidad of cantidades.values()) {
    if (cantidad > 99) throw new HttpError(400, 'Máximo 99 unidades por producto');
  }
  return cantidades;
}

/**
 * Compra con pago simulado (HU 05). Todo pasa en una transacción:
 * si algo falla (sin stock, producto oculto...) no se guarda nada.
 */
async function crear(idUsuario, { direccion_envio, ciudad, id_metodo, items }) {
  const cantidades = limpiarItems(items);
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [metodos] = await conn.query('SELECT 1 FROM metodos_pago WHERE id_metodo = ?', [id_metodo]);
    if (!metodos.length) {
      throw new HttpError(400, 'Revisa los datos del formulario', { id_metodo: 'Elige un método de pago válido' });
    }

    // FOR UPDATE bloquea esos productos hasta terminar, así dos compras a la vez no venden el mismo stock
    const [productos] = await conn.query(
      'SELECT id_producto, nombre, precio, stock, activo FROM productos WHERE id_producto IN (?) FOR UPDATE',
      [[...cantidades.keys()]]
    );

    const detalle = [];
    for (const [id, cantidad] of cantidades) {
      const producto = productos.find((p) => p.id_producto === id);
      if (!producto || !producto.activo) {
        throw new HttpError(409, 'Un producto de tu carrito ya no está disponible');
      }
      if (cantidad > producto.stock) {
        throw new HttpError(409, `No hay suficiente stock de "${producto.nombre}" (quedan ${producto.stock})`);
      }
      // El precio sale de la base de datos, nunca del navegador
      detalle.push({ id, cantidad, precio: producto.precio });
    }

    // 1. Pedido (queda "Pagado" porque el pago simulado siempre se aprueba)
    const [pedido] = await conn.query(
      `INSERT INTO pedidos (id_usuario, id_estado, direccion_envio, ciudad)
       VALUES (?, (SELECT id_estado FROM estados_pedido WHERE nombre = 'Pagado'), ?, ?)`,
      [idUsuario, direccion_envio, ciudad]
    );
    const idPedido = pedido.insertId;

    // 2. Detalle con el precio de hoy y 3. descontar el stock
    for (const item of detalle) {
      await conn.query(
        'INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
        [idPedido, item.id, item.cantidad, item.precio]
      );
      await conn.query('UPDATE productos SET stock = stock - ? WHERE id_producto = ?', [item.cantidad, item.id]);
    }

    // 4. Pago simulado
    const referencia = `SIM-${String(idPedido).padStart(6, '0')}`;
    await conn.query(
      "INSERT INTO pagos (id_pedido, id_metodo, referencia, estado) VALUES (?, ?, ?, 'aprobado')",
      [idPedido, id_metodo, referencia]
    );

    await conn.commit();

    const total = detalle.reduce((suma, item) => suma + item.cantidad * item.precio, 0);
    return { id_pedido: idPedido, referencia, total };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

module.exports = { metodosPago, crear };
