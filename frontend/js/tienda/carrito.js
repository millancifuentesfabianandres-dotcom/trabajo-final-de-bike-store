import { api, onUnauthorized } from '../api.js';
import { getCart, setQuantity, removeFromCart, clearCart, syncCart } from '../carrito.js';
import { renderHeader, usuarioActual } from './header.js';
import {
  esc, formatMoney, formatNumber, toast, fotoProducto,
  formData, clearErrors, showErrors, setLoading, fillSelect,
} from '../utils.js';

let productos = []; // productos actuales de la tienda (precio y stock reales)

const $items = document.getElementById('items');
const checkout = document.getElementById('checkout');
const btnPagar = document.getElementById('btnPagar');

renderHeader();

// Si la sesión expira al pagar, se muestra otra vez "Inicia sesión para comprar"
onUnauthorized(() => {
  toast('Tu sesión expiró, inicia sesión de nuevo', 'error');
  renderHeader();
  pintar();
});

/** Trae los productos y ajusta el carrito al stock que hay hoy. */
async function cargar() {
  try {
    productos = await api.get('/catalogo/productos');
  } catch (error) {
    toast(error.message, 'error');
    return; // sin datos del servidor no tocamos el carrito
  }
  syncCart(productos).forEach((aviso) => toast(aviso, 'error'));
  pintar();
}

function pintar() {
  const items = getCart();
  document.getElementById('vacio').hidden = items.length > 0;
  document.getElementById('contenido').hidden = items.length === 0;
  if (!items.length) return;

  let total = 0;
  let unidades = 0;

  $items.innerHTML = items.map((item) => {
    const p = productos.find((x) => x.id_producto === item.id_producto);
    const subtotal = p.precio * item.cantidad;
    total += subtotal;
    unidades += item.cantidad;

    return `
      <article class="cart-item" data-id="${p.id_producto}">
        ${fotoProducto(p.imagen_url)}
        <div class="cart-item-info">
          <span class="product-cat">${esc(p.categoria)}</span>
          <strong>${esc(p.nombre)}</strong>
          <span class="small muted">${formatMoney(p.precio)} c/u</span>
        </div>
        <button type="button" class="icon-btn danger cart-item-remove" data-accion="quitar" title="Quitar del carrito">
          <i class="fa-solid fa-trash"></i>
        </button>
        <div class="qty">
          <button type="button" data-accion="restar" aria-label="Quitar una unidad" ${item.cantidad <= 1 ? 'disabled' : ''}>−</button>
          <span>${item.cantidad}</span>
          <button type="button" data-accion="sumar" aria-label="Agregar una unidad" ${item.cantidad >= p.stock ? 'disabled' : ''}>+</button>
        </div>
        <strong class="cart-item-total">${formatMoney(subtotal)}</strong>
      </article>`;
  }).join('');

  document.getElementById('unidades').textContent = `${formatNumber(unidades)} ${unidades === 1 ? 'unidad' : 'unidades'}`;
  document.getElementById('total').textContent = formatMoney(total);
  btnPagar.textContent = `Pagar ${formatMoney(total)}`;

  // Qué se muestra según la sesión
  const user = usuarioActual();
  document.getElementById('pedirLogin').hidden = Boolean(user);
  document.getElementById('soloClientes').hidden = user?.rol !== 'admin';
  checkout.hidden = user?.rol !== 'cliente';
}

// Botones − / + / quitar de cada producto
$items.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-accion]');
  if (!button) return;

  const id = Number(button.closest('.cart-item').dataset.id);
  const producto = productos.find((p) => p.id_producto === id);
  const item = getCart().find((i) => i.id_producto === id);

  let error = null;
  if (button.dataset.accion === 'quitar') removeFromCart(id);
  if (button.dataset.accion === 'sumar') error = setQuantity(producto, item.cantidad + 1);
  if (button.dataset.accion === 'restar') error = setQuantity(producto, item.cantidad - 1);

  if (error) toast(error, 'error');
  pintar();
});

// ---------- Pagar (solo clientes con sesión) ----------
async function cargarMetodosPago() {
  try {
    const metodos = await api.get('/pedidos/metodos-pago');
    fillSelect(checkout.id_metodo, metodos, 'id_metodo', 'nombre', 'Elige cómo pagar');
  } catch (error) {
    if (error.status !== 401) toast(error.message, 'error');
  }
}

checkout.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors(checkout);
  if (!checkout.reportValidity()) return;

  setLoading(btnPagar, true);
  try {
    // Solo se envían ids y cantidades: el servidor pone los precios y revisa el stock
    const compra = await api.post('/pedidos', { ...formData(checkout), items: getCart() });
    clearCart();
    mostrarExito(compra);
  } catch (error) {
    if (error.status === 409) {
      // El stock cambió mientras comprabas: se actualiza el carrito
      toast(error.message, 'error');
      await cargar();
    } else if (error.status !== 401) {
      showErrors(checkout, error);
    }
  } finally {
    setLoading(btnPagar, false);
  }
});

function mostrarExito(compra) {
  document.getElementById('titulo').hidden = true;
  document.getElementById('contenido').hidden = true;
  document.getElementById('exito').hidden = false;
  document.getElementById('exitoDetalle').innerHTML = `
    Pedido <strong>#${compra.id_pedido}</strong> · Referencia <strong>${esc(compra.referencia)}</strong><br>
    Total pagado: <strong>${formatMoney(compra.total)}</strong>`;
  window.scrollTo({ top: 0 });
}

await cargar();
if (usuarioActual()?.rol === 'cliente') cargarMetodosPago();
