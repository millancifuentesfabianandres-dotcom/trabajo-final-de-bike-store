import { getUser, isAdmin, clearSession } from '../auth.js';
import { onUnauthorized } from '../api.js';
import { esc, initials } from '../utils.js';

const NAV = [
  { id: 'tablero', href: 'index.html', icon: 'fa-chart-line', text: 'Tablero' },
  { id: 'productos', href: 'productos.html', icon: 'fa-bicycle', text: 'Productos' },
  { id: 'categorias', href: 'categorias.html', icon: 'fa-tags', text: 'Categorías' },
  { id: 'usuarios', href: 'usuarios.html', icon: 'fa-users', text: 'Usuarios' },
  { id: 'reportes', href: 'reportes.html', icon: 'fa-file-lines', text: 'Informes' },
  { id: 'tienda', href: '../index.html', icon: 'fa-store', text: 'Ver tienda' },
];

const irAlLogin = () => location.replace('login.html');

/**
 * Protege la página (solo admin), pinta el menú lateral y devuelve el usuario.
 * Si no hay sesión de admin redirige al login y devuelve null.
 */
export function initAdmin(paginaActiva) {
  if (!isAdmin()) {
    irAlLogin();
    return null;
  }

  // Si el token expira mientras se usa el panel, vuelve al login
  onUnauthorized(irAlLogin);

  const user = getUser();
  document.getElementById('sidebar').innerHTML = `
    <a class="brand" href="index.html">
      <img src="../assets/img/logo.svg" alt="BikeStore">
      <div><strong>BikeStore</strong><small>Panel administrativo</small></div>
    </a>
    <nav class="nav">
      ${NAV.map((item) => `
        <a href="${item.href}" class="${item.id === paginaActiva ? 'active' : ''}" title="${item.text}">
          <i class="fa-solid ${item.icon}"></i><span>${item.text}</span>
        </a>`).join('')}
    </nav>
    <div class="sidebar-user">
      <div class="user-chip">
        <span class="avatar">${esc(initials(user.nombres, user.apellidos))}</span>
        <div><strong>${esc(`${user.nombres} ${user.apellidos}`)}</strong><small>${esc(user.email)}</small></div>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="btnLogout">
        <i class="fa-solid fa-right-from-bracket"></i><span>Cerrar sesión</span>
      </button>
    </div>`;

  document.getElementById('btnLogout').addEventListener('click', () => {
    clearSession();
    irAlLogin();
  });

  // Cualquier botón con data-close cierra su <dialog>
  document.addEventListener('click', (e) => {
    const button = e.target.closest('[data-close]');
    if (button) button.closest('dialog')?.close();
  });

  document.body.classList.add('ready');
  return user;
}
