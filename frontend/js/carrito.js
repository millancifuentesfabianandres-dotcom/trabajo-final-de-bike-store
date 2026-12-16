/*
 * Carrito de compras (HU 02) guardado en localStorage.
 * Solo guarda { id_producto, cantidad }: el nombre, el precio y el stock
 * siempre se leen del servidor, así nadie puede cambiar un precio desde el navegador.
 */
const CART_KEY = 'bikestore_carrito';
const MAX_POR_PRODUCTO = 99;

export function getCart() {
  try {
    const items = JSON.parse(localStorage.getItem(CART_KEY));
    if (!Array.isArray(items)) return [];
    return items.filter((i) => Number.isInteger(i?.id_producto) && Number.isInteger(i?.cantidad) && i.cantidad > 0);
  } catch {
    return [];
  }
}

function save(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('carrito')); // el header actualiza el contador
}

export const cartCount = () => getCart().reduce((suma, item) => suma + item.cantidad, 0);

const unidades = (n) => `${n} ${n === 1 ? 'unidad' : 'unidades'}`;
const limite = (producto) => Math.min(producto.stock, MAX_POR_PRODUCTO);
const sinStock = (producto) => (producto.stock === 0
  ? `"${producto.nombre}" está agotado`
  : `Solo hay ${unidades(limite(producto))} de "${producto.nombre}"`);

/** Suma unidades sin pasarse del stock. Devuelve un mensaje de error o null si todo bien. */
export function addToCart(producto, cantidad = 1) {
  const items = getCart();
  const item = items.find((i) => i.id_producto === producto.id_producto);
  const nueva = (item?.cantidad || 0) + cantidad;

  if (nueva > limite(producto)) return sinStock(producto);

  if (item) item.cantidad = nueva;
  else items.push({ id_producto: producto.id_producto, cantidad });
  save(items);
  return null;
}

/** Cambia la cantidad de un producto (entre 1 y el stock). Devuelve un mensaje de error o null. */
export function setQuantity(producto, cantidad) {
  if (cantidad < 1) return 'La cantidad mínima es 1';
  if (cantidad > limite(producto)) return sinStock(producto);

  save(getCart().map((i) => (i.id_producto === producto.id_producto ? { ...i, cantidad } : i)));
  return null;
}

export function removeFromCart(idProducto) {
  save(getCart().filter((i) => i.id_producto !== idProducto));
}

export function clearCart() {
  save([]);
}

/**
 * Compara el carrito con los productos actuales de la tienda:
 * quita los que ya no se venden y baja las cantidades al stock que queda.
 * Devuelve los avisos para mostrarle al cliente.
 */
export function syncCart(productos) {
  const avisos = [];
  const items = [];

  for (const item of getCart()) {
    const producto = productos.find((p) => p.id_producto === item.id_producto);
    if (!producto) {
      avisos.push('Quitamos del carrito un producto que ya no está disponible');
      continue;
    }
    if (producto.stock === 0) {
      avisos.push(`"${producto.nombre}" se agotó y lo quitamos del carrito`);
      continue;
    }
    const cantidad = Math.min(item.cantidad, limite(producto));
    if (cantidad < item.cantidad) avisos.push(`Ajustamos "${producto.nombre}" a ${unidades(cantidad)} (es lo que queda)`);
    items.push({ id_producto: producto.id_producto, cantidad });
  }

  save(items);
  return avisos;
}
