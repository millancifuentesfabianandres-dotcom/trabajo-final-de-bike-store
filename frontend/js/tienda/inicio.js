import { api } from '../api.js';
import { addToCart } from '../carrito.js';
import { renderHeader } from './header.js';
import { esc, formatMoney, toast, fotoProducto } from '../utils.js';

// Filtros del catálogo: texto del buscador y categoría elegida
const filtros = {
  q: new URLSearchParams(location.search).get('q') || '',
  categoria: null,
};
let categorias = [];
let productos = [];

const $categorias = document.getElementById('categorias');
const $productos = document.getElementById('productos');
const $titulo = document.getElementById('tituloProductos');
const $verTodos = document.getElementById('verTodos');

renderHeader({
  q: filtros.q,
  onSearch(q, alPresionarEnter) {
    filtros.q = q;
    cargarProductos();
    if (alPresionarEnter) bajarALista();
  },
});

// ---------- Categorías ----------
async function cargarCategorias() {
  try {
    categorias = await api.get('/catalogo/categorias');
    pintarCategorias();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function pintarCategorias() {
  $categorias.innerHTML = categorias.map((c) => `
    <button type="button" class="category-card ${c.id_categoria === filtros.categoria?.id_categoria ? 'active' : ''}"
            data-id="${c.id_categoria}">
      ${fotoProducto(c.imagen_url)}
      <span class="category-name">
        <strong>${esc(c.nombre)}</strong>
        <small>${c.total_productos} ${c.total_productos === 1 ? 'producto' : 'productos'}</small>
      </span>
    </button>`).join('');
}

// ---------- Productos ----------
async function cargarProductos() {
  const params = new URLSearchParams();
  if (filtros.q) params.set('q', filtros.q);
  if (filtros.categoria) params.set('categoria', filtros.categoria.id_categoria);

  try {
    productos = await api.get(`/catalogo/productos?${params}`);
    pintarProductos();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function avisoStock(stock) {
  if (stock === 0) return '<small class="stock-note">Agotado</small>';
  if (stock <= 5) return `<small class="stock-note">¡Quedan ${stock}!</small>`;
  return '';
}

function pintarProductos() {
  const titulo = filtros.categoria ? filtros.categoria.nombre : 'Todos los productos';
  $titulo.textContent = filtros.q ? `${titulo} · “${filtros.q}”` : titulo;
  $verTodos.hidden = !filtros.q && !filtros.categoria;

  if (!productos.length) {
    $productos.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-magnifying-glass"></i>
        <p>No encontramos productos con esa búsqueda.</p>
      </div>`;
    return;
  }

  $productos.innerHTML = productos.map((p) => `
    <article class="product-card">
      ${fotoProducto(p.imagen_url)}
      <div class="product-body">
        <span class="product-cat">${esc(p.categoria)}</span>
        <h3 class="product-name">${esc(p.nombre)}</h3>
        <p class="product-desc">${esc(p.descripcion)}</p>
        <div class="product-foot">
          <div>
            <strong class="product-price">${formatMoney(p.precio)}</strong>
            ${avisoStock(p.stock)}
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-id="${p.id_producto}" ${p.stock === 0 ? 'disabled' : ''}>
            <i class="fa-solid fa-cart-plus"></i>Agregar
          </button>
        </div>
      </div>
    </article>`).join('');
}

function bajarALista() {
  document.getElementById('listaProductos').scrollIntoView({ behavior: 'smooth' });
}

// ---------- Eventos ----------
// Clic en una categoría: filtra (otro clic en la misma quita el filtro)
$categorias.addEventListener('click', (e) => {
  const card = e.target.closest('.category-card');
  if (!card) return;
  const id = Number(card.dataset.id);
  filtros.categoria = filtros.categoria?.id_categoria === id ? null : categorias.find((c) => c.id_categoria === id);
  pintarCategorias();
  cargarProductos();
  bajarALista();
});

$verTodos.addEventListener('click', () => {
  filtros.q = '';
  filtros.categoria = null;
  document.querySelector('.store-search input').value = '';
  pintarCategorias();
  cargarProductos();
});

// Agregar al carrito (valida que no se pase del stock)
$productos.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-id]');
  if (!button) return;
  const producto = productos.find((p) => p.id_producto === Number(button.dataset.id));

  const error = addToCart(producto);
  if (error) toast(error, 'error');
  else toast(`"${producto.nombre}" se agregó al carrito`);
});

cargarCategorias();
cargarProductos().then(() => {
  if (filtros.q) bajarALista(); // vino de buscar en otra página
});
