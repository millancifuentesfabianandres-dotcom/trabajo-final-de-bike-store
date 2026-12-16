import { getToken, clearSession } from './auth.js';

// El frontend lo sirve el mismo backend, por eso basta con '/api'
const API_URL = '/api';

export class ApiError extends Error {
  constructor(status, message, errors = null) {
    super(message);
    this.status = status;
    this.errors = errors; // { campo: 'mensaje' } cuando falla una validación
  }
}

let unauthorizedHandler = null;

/** Qué hacer cuando la sesión expira (cada sección decide a dónde redirigir). */
export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
}

async function request(method, path, body) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor. ¿Está encendido el backend?');
  }

  if (response.status === 401 && token && unauthorizedHandler) {
    clearSession();
    unauthorizedHandler();
  }
  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(response.status, data.message || 'Ocurrió un error inesperado', data.errors);
  }
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),
};
