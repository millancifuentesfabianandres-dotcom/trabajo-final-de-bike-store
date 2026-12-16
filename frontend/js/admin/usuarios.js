import { api } from '../api.js';
import { initAdmin } from './layout.js';
import {
  esc, badge, initials, toast, formData, fillForm, fillSelect,
  clearErrors, showErrors, setLoading, debounce,
} from '../utils.js';

const tabla = document.getElementById('tabla');
const buscar = document.getElementById('buscar');
const dialog = document.getElementById('dialogUsuario');
const form = document.getElementById('formUsuario');

let usuarios = [];
let editandoId = null; // null = creando uno nuevo

// ---------- Listado ----------
async function cargarRoles() {
  const roles = await api.get('/usuarios/roles');
  fillSelect(form.id_rol, roles, 'id_rol', 'nombre', 'Selecciona un rol');
}

async function cargar() {
  try {
    usuarios = await api.get(`/usuarios?q=${encodeURIComponent(buscar.value.trim())}`);
    render();
  } catch (error) {
    toast(error.message, 'error');
  }
}

function render() {
  if (!usuarios.length) {
    tabla.innerHTML = '<tr><td colspan="5" class="table-empty">No hay usuarios.</td></tr>';
    return;
  }
  tabla.innerHTML = usuarios.map((u) => `
    <tr>
      <td>
        <div class="cell-main">
          <span class="avatar">${esc(initials(u.nombres, u.apellidos))}</span>
          <div>
            <strong>${esc(`${u.nombres} ${u.apellidos}`)}</strong>
            <small>${esc(u.email)}</small>
          </div>
        </div>
      </td>
      <td>${esc(u.telefono || '—')}</td>
      <td>${badge(u.rol, u.rol === 'admin' ? 'dark' : 'neutral')}</td>
      <td>${badge(u.activo ? 'Activo' : 'Inactivo')}</td>
      <td class="actions">
        <button type="button" class="icon-btn" data-editar="${u.id_usuario}" title="Editar"><i class="fa-solid fa-pen"></i></button>
      </td>
    </tr>`).join('');
}

// ---------- Crear / editar ----------
function abrir(usuario) {
  editandoId = usuario ? usuario.id_usuario : null;
  document.getElementById('dialogTitulo').textContent = usuario ? 'Editar usuario' : 'Nuevo usuario';
  clearErrors(form);
  fillForm(form, usuario || { activo: true });

  // La contraseña es obligatoria al crear y opcional al editar
  form.password.required = !usuario;
  document.getElementById('passwordLabel').textContent = usuario ? 'Nueva contraseña' : 'Contraseña *';
  document.getElementById('passwordAyuda').textContent = usuario
    ? 'Déjala vacía para no cambiarla.'
    : 'Mínimo 8 caracteres, con letras y números.';

  dialog.showModal();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors(form);
  if (!form.reportValidity()) return;

  const boton = form.querySelector('[type="submit"]');
  setLoading(boton, true);
  try {
    if (editandoId) await api.put(`/usuarios/${editandoId}`, formData(form));
    else await api.post('/usuarios', formData(form));

    dialog.close();
    toast(editandoId ? 'Usuario actualizado' : 'Usuario creado');
    cargar();
  } catch (error) {
    showErrors(form, error);
  } finally {
    setLoading(boton, false);
  }
});

// ---------- Eventos ----------
tabla.addEventListener('click', (e) => {
  const boton = e.target.closest('button[data-editar]');
  if (boton) abrir(usuarios.find((u) => u.id_usuario === Number(boton.dataset.editar)));
});

buscar.addEventListener('input', debounce(cargar));
document.getElementById('btnNuevo').addEventListener('click', () => abrir(null));

if (initAdmin('usuarios')) {
  cargarRoles().then(cargar).catch((error) => toast(error.message, 'error'));
}
