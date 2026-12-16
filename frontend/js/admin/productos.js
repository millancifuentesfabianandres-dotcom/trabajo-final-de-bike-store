import { api } from '../api.js';
import { initAdmin } from './layout.js';
import {
  esc, badge, formatMoney, toast, formData, fillForm, fillSelect,
  clearErrors, showErrors, setLoading, debounce,
} from '../utils.js';

const tabla = document.getElementById('tabla');
const buscar = document.getElementById('buscar');
const filtroCategoria = document.getElementById('filtroCategoria');
const dialog = document.getElementById('dialogProducto');
const form = document.getElementById('formProducto');
const preview = document.getElementById('preview');
const imagenAyuda = document.getElementById('imagenAyuda');

let productos = [];
let editandoId = null; // null = creando uno nuevo

// ---------- Listado ----------
async function cargarCategorias() {
  const categorias = await api.get('/categorias');
  fillSelect(filtroCategoria, categorias, 'id_categoria', 'nombre', 'Todas las categorías');
  fillSelect(form.id_categoria, categorias, 'id_categoria', 'nombre', 'Selecciona una categoría');
}

async function cargar() {
  const params = new URLSearchParams({ q: buscar.value.trim(), categoria: filtroCategoria.value });
  try {
    productos = await api.get(`/productos?${params}`);
    render();
  } catch (error) {
    toast(error.message, 'error');
  }
}

const miniatura = (url) => (url
  ? `<img class="thumb" src="${esc(url)}" alt="" referrerpolicy="no-referrer">`
  : '<span class="thumb"><i class="fa-solid fa-bicycle"></i></span>');

function render() {
  if (!productos.length) {
    tabla.innerHTML = '<tr><td colspan="6" class="table-empty">No hay productos.</td></tr>';
    return;
  }
  tabla.innerHTML = productos.map((p) => `
    <tr>
      <td>
        <div class="cell-main">
          ${miniatura(p.imagen_url)}
          <strong>${esc(p.nombre)}</strong>
        </div>
      </td>
      <td>${esc(p.categoria)}</td>
      <td class="num">${formatMoney(p.precio)}</td>
      <td class="num">${p.stock === 0 ? badge('Agotado', 'critical') : p.stock}</td>
      <td>${badge(p.activo ? 'Activo' : 'Inactivo')}</td>
      <td class="actions">
        <button type="button" class="icon-btn" data-editar="${p.id_producto}" title="Editar"><i class="fa-solid fa-pen"></i></button>
        <button type="button" class="icon-btn danger" data-eliminar="${p.id_producto}" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>`).join('');
}

// ---------- Vista previa de la imagen ----------
function mostrarPreview() {
  const url = form.imagen_url.value.trim();
  imagenAyuda.classList.remove('is-error');
  imagenAyuda.textContent = 'Clic derecho sobre una imagen de internet > "Copiar dirección de imagen" y pégala aquí.';

  if (!url) {
    preview.innerHTML = '<i class="fa-solid fa-image"></i>';
    return;
  }
  const img = document.createElement('img');
  img.referrerPolicy = 'no-referrer';
  img.src = url;
  img.onerror = () => {
    preview.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
    imagenAyuda.classList.add('is-error');
    imagenAyuda.textContent = 'No se pudo cargar la imagen con ese link. Prueba copiando la dirección de otra imagen.';
  };
  preview.replaceChildren(img);
}

form.imagen_url.addEventListener('input', debounce(mostrarPreview, 300));

// ---------- Crear / editar ----------
function abrir(producto) {
  editandoId = producto ? producto.id_producto : null;
  document.getElementById('dialogTitulo').textContent = producto ? 'Editar producto' : 'Nuevo producto';
  clearErrors(form);
  fillForm(form, producto || { activo: true });
  mostrarPreview();
  dialog.showModal();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors(form);
  if (!form.reportValidity()) return;

  const boton = form.querySelector('[type="submit"]');
  setLoading(boton, true);
  try {
    if (editandoId) await api.put(`/productos/${editandoId}`, formData(form));
    else await api.post('/productos', formData(form));

    dialog.close();
    toast(editandoId ? 'Producto actualizado' : 'Producto creado');
    cargar();
  } catch (error) {
    showErrors(form, error);
  } finally {
    setLoading(boton, false);
  }
});

// ---------- Eliminar ----------
async function eliminar(producto) {
  if (!confirm(`¿Eliminar "${producto.nombre}"?`)) return;
  try {
    await api.delete(`/productos/${producto.id_producto}`);
    toast('Producto eliminado');
    cargar();
  } catch (error) {
    toast(error.message, 'error');
  }
}

// ---------- Eventos ----------
tabla.addEventListener('click', (e) => {
  const boton = e.target.closest('button');
  if (!boton) return;
  const id = Number(boton.dataset.editar || boton.dataset.eliminar);
  const producto = productos.find((p) => p.id_producto === id);
  if (boton.dataset.editar) abrir(producto);
  if (boton.dataset.eliminar) eliminar(producto);
});

// Si una imagen de la tabla no carga, muestra el ícono
tabla.addEventListener('error', (e) => {
  if (e.target.tagName === 'IMG') e.target.outerHTML = miniatura(null);
}, true);

buscar.addEventListener('input', debounce(cargar));
filtroCategoria.addEventListener('change', cargar);
document.getElementById('btnNuevo').addEventListener('click', () => abrir(null));

if (initAdmin('productos')) {
  cargarCategorias().then(cargar).catch((error) => toast(error.message, 'error'));
}
