import { getToken, getUser, clearSession } from '../auth.js';
import { cartCount } from '../carrito.js';
import { esc, initials, debounce } from '../utils.js';

/** Usuario con sesión iniciada, o null. */
export function usuarioActual() {
  return getToken() ? getUser() : null;
}

/**
 * Pinta el header de la tienda: logo, buscador, carrito y usuario (como el mockup).
 *  - onSearch: en el inicio el buscador filtra ahí mismo.
 *    En las demás páginas el buscador lleva a index.html?q=...
 */
export function renderHeader({ q = '', onSearch } = {}) {
  const user = usuarioActual();
  const header = document.getElementById('header');

  header.innerHTML = `
    <a class="store-brand" href="index.html">
      <img src="assets/img/logo.svg" alt=""><span>BikeStore</span>
    </a>

    <form class="search store-search" action="index.html" role="search">
      <i class="fa-solid fa-magnifying-glass"></i>
      <input class="input" type="search" name="q" value="${esc(q)}" placeholder="Buscar..."
             maxlength="60" aria-label="Buscar productos">
    </form>

    <nav class="store-actions">
      <a class="store-icon" href="carrito.html" title="Carrito" aria-label="Carrito">
        <i class="fa-solid fa-cart-shopping"></i><span class="cart-count" id="cartCount"></span>
      </a>
      ${user ? menuUsuario(user) : `
      <a class="store-icon" href="login.html" title="Iniciar sesión" aria-label="Iniciar sesión">
        <i class="fa-solid fa-user"></i>
      </a>`}
    </nav>`;

  if (onSearch) {
    const form = header.querySelector('form');
    const buscar = debounce(() => onSearch(form.q.value.trim()), 350);
    form.q.addEventListener('input', buscar);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      onSearch(form.q.value.trim(), true);
    });
  }

  header.querySelector('#btnSalir')?.addEventListener('click', () => {
    clearSession();
    location.reload();
  });

  // Cierra el menú del usuario al hacer clic por fuera
  document.addEventListener('click', (e) => {
    const menu = header.querySelector('.user-menu[open]');
    if (menu && !menu.contains(e.target)) menu.removeAttribute('open');
  });

  pintarContador();
  window.addEventListener('carrito', pintarContador);
  window.addEventListener('storage', pintarContador); // cambios desde otra pestaña
}

function menuUsuario(user) {
  return `
    <details class="user-menu">
      <summary class="store-icon" title="Mi cuenta" aria-label="Mi cuenta">
        <span class="store-avatar">${esc(initials(user.nombres, user.apellidos))}</span>
      </summary>
      <div class="user-menu-panel">
        <div class="user-menu-name">
          <strong>${esc(`${user.nombres} ${user.apellidos}`)}</strong>
          <small>${esc(user.email)}</small>
        </div>
        ${user.rol === 'admin' ? `
        <a class="btn btn-secondary btn-sm" href="admin/index.html">
          <i class="fa-solid fa-chart-line"></i>Panel admin
        </a>` : ''}
        <button type="button" class="btn btn-primary btn-sm" id="btnSalir">
          <i class="fa-solid fa-right-from-bracket"></i>Cerrar sesión
        </button>
      </div>
    </details>`;
}

function pintarContador() {
  const total = cartCount();
  document.getElementById('cartCount').textContent = total > 99 ? '99+' : total || '';
}
