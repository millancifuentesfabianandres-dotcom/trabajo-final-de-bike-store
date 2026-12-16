/*
 * Login (HU 04) y registro (HU 03) de la tienda.
 * Las dos páginas hacen lo mismo: enviar el formulario, guardar la sesión y volver.
 * El formulario dice a qué ruta del API se envía con data-api.
 */
import { api } from '../api.js';
import { saveSession } from '../auth.js';
import { formData, clearErrors, showErrors, setLoading } from '../utils.js';

const form = document.getElementById('cuentaForm');

// A dónde volver después de entrar (ej: login.html?volver=carrito.html).
// Solo se aceptan páginas de la tienda, nunca otro sitio web.
const volver = new URLSearchParams(location.search).get('volver');
const destino = /^[\w-]+\.html$/.test(volver || '') ? volver : 'index.html';

// El link a login/registro conserva el "volver"
if (destino !== 'index.html') {
  document.querySelectorAll('a[data-volver]').forEach((a) => {
    a.href += `?volver=${encodeURIComponent(destino)}`;
  });
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors(form);

  // Registro: las dos contraseñas deben ser iguales
  const confirmar = form.elements.confirmar;
  if (confirmar) {
    confirmar.setCustomValidity(confirmar.value === form.elements.password.value ? '' : 'Las contraseñas no coinciden');
  }
  if (!form.reportValidity()) return;

  const datos = formData(form);
  delete datos.confirmar; // no se envía al servidor

  const button = form.querySelector('[type="submit"]');
  setLoading(button, true);
  try {
    const sesion = await api.post(form.dataset.api, datos);
    saveSession(sesion);
    // El admin va a su panel; el cliente vuelve a donde estaba
    location.replace(sesion.usuario.rol === 'admin' ? 'admin/index.html' : destino);
  } catch (error) {
    showErrors(form, error);
    setLoading(button, false);
  }
});
