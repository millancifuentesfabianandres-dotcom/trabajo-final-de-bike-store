/* =====================================================================
   Utilidades compartidas: formatos, HTML seguro, avisos y formularios
   ===================================================================== */

// ---------- Formatos (Colombia) ----------
const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const number = new Intl.NumberFormat('es-CO');
const shortDate = new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });

export const formatMoney = (value) => money.format(Number(value) || 0);
export const formatNumber = (value) => number.format(Number(value) || 0);

/** '2026-12-12 16:20:00' -> '12 dic 2026' */
export function formatDate(value) {
  if (!value) return '—';
  return shortDate.format(new Date(String(value).replace(' ', 'T')));
}

export const initials = (nombres = '', apellidos = '') =>
  `${nombres.trim()[0] || ''}${apellidos.trim()[0] || ''}`.toUpperCase();

// ---------- HTML seguro ----------
/** Escapa texto antes de meterlo en innerHTML (evita inyección de HTML). */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

// ---------- Etiquetas de estado ----------
const COLORES = {
  Activo: 'good',
  Inactivo: 'neutral',
  Pendiente: 'warning',
  Pagado: 'good',
  Enviado: 'good',
  Entregado: 'good',
  Cancelado: 'critical',
};

export const badge = (texto, color = COLORES[texto] || 'neutral') =>
  `<span class="badge ${color}">${esc(texto)}</span>`;

// ---------- Foto de producto (tienda) ----------
/** Si no hay foto o el link falla (onerror), se ve el ícono que queda detrás. */
export const fotoProducto = (url) => `
  <div class="product-img">
    <i class="fa-solid fa-bicycle"></i>
    ${url ? `<img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}
  </div>`;

// ---------- Avisos (toasts) ----------
export function toast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.append(container);
  }

  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `
    <i class="fa-solid ${type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}"></i>
    <span>${esc(message)}</span>`;
  container.append(el);
  setTimeout(() => el.remove(), type === 'error' ? 5000 : 3000);
}

// ---------- Formularios ----------
/** Lee los campos con name de un formulario. Los checkbox se leen como true/false. */
export function formData(form) {
  const data = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    data[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim();
  }
  return data;
}

/** Llena un formulario con un objeto (los campos que no vengan quedan vacíos). */
export function fillForm(form, values = {}) {
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === 'checkbox') el.checked = Boolean(values[el.name]);
    else el.value = values[el.name] ?? '';
  }
}

export function clearErrors(form) {
  form.querySelectorAll('.field.has-error').forEach((field) => field.classList.remove('has-error'));
  form.querySelectorAll('.field-error').forEach((small) => { small.textContent = ''; });
  form.querySelector('.form-alert').hidden = true;
}

/** Muestra los errores del backend: { message, errors: { campo: 'mensaje' } } */
export function showErrors(form, error) {
  for (const [name, message] of Object.entries(error.errors || {})) {
    const field = form.elements[name]?.closest('.field');
    if (!field) continue;
    field.classList.add('has-error');
    field.querySelector('.field-error').textContent = message;
  }
  const alert = form.querySelector('.form-alert');
  alert.textContent = error.message;
  alert.hidden = false;
}

export function setLoading(button, loading) {
  button.disabled = loading;
  button.classList.toggle('is-loading', loading);
}

/** Llena un <select> con una lista de objetos. */
export function fillSelect(select, items, valueKey, labelKey, placeholder) {
  select.innerHTML = `<option value="">${esc(placeholder)}</option>` +
    items.map((item) => `<option value="${item[valueKey]}">${esc(item[labelKey])}</option>`).join('');
}

/** Espera a que el usuario deje de escribir antes de ejecutar fn. */
export function debounce(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
