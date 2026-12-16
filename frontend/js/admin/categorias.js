import { api } from '../api.js';
import { initAdmin } from './layout.js';
import { esc, toast, formData, fillForm, clearErrors, showErrors, setLoading } from '../utils.js';

const tabla = document.getElementById('tabla');
const dialog = document.getElementById('dialogCategoria');
const form = document.getElementById('formCategoria');

let categorias = [];
let editandoId = null; // null = creando una nueva

// ---------- Listado ----------
async function cargar() {
  try {
    categorias = await api.get('/categorias');
    render();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function render() {
  if (!categorias.length) {
    tabla.innerHTML = '<tr><td colspan="4" class="table-empty">Aún no hay categorías.</td></tr>';
    return;
  }
  tabla.innerHTML = categorias.map((c) => `
    <tr>
      <td><strong>${esc(c.nombre)}</strong></td>
      <td class="muted">${esc(c.descripcion || '—')}</td>
      <td class="num">${c.total_productos}</td>
      <td class="actions">
        <button type="button" class="icon-btn" data-editar="${c.id_categoria}" title="Editar"><i class="fa-solid fa-pen"></i></button>
        <button type="button" class="icon-btn danger" data-eliminar="${c.id_categoria}" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>`).join('');
}

// ---------- Crear / editar ----------
function abrir(categoria) {
  editandoId = categoria ? categoria.id_categoria : null;
  document.getElementById('dialogTitulo').textContent = categoria ? 'Editar categoría' : 'Nueva categoría';
  clearErrors(form);
  fillForm(form, categoria || {});
  dialog.showModal();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors(form);
  if (!form.reportValidity()) return;

  const boton = form.querySelector('[type="submit"]');
  setLoading(boton, true);
  try {
    if (editandoId) await api.put(`/categorias/${editandoId}`, formData(form));
    else await api.post('/categorias', formData(form));

    dialog.close();
    toast(editandoId ? 'Categoría actualizada' : 'Categoría creada');
    cargar();
  } catch (error) {
    showErrors(form, error);
  } finally {
    setLoading(boton, false);
  }
});

// ---------- Eliminar ----------
async function eliminar(categoria) {
  if (!confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return;
  try {
    await api.delete(`/categorias/${categoria.id_categoria}`);
    toast('Categoría eliminada');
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
  const categoria = categorias.find((c) => c.id_categoria === id);
  if (boton.dataset.editar) abrir(categoria);
  if (boton.dataset.eliminar) eliminar(categoria);
});

document.getElementById('btnNueva').addEventListener('click', () => abrir(null));

if (initAdmin('categorias')) cargar();
