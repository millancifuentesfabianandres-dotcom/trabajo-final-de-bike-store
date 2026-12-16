import { api } from '../api.js';
import { saveSession, isAdmin } from '../auth.js';
import { formData, clearErrors, showErrors, setLoading } from '../utils.js';

// Si ya hay sesión de admin, directo al tablero
if (isAdmin()) location.replace('index.html');

const form = document.getElementById('loginForm');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors(form);
  if (!form.reportValidity()) return;

  const button = form.querySelector('[type="submit"]');
  setLoading(button, true);
  try {
    const sesion = await api.post('/auth/login', formData(form));
    if (sesion.usuario.rol !== 'admin') {
      showErrors(form, { message: 'Esta cuenta no tiene permisos de administrador.' });
      return;
    }
    saveSession(sesion);
    location.replace('index.html');
  } catch (error) {
    showErrors(form, error);
  } finally {
    setLoading(button, false);
  }
});
