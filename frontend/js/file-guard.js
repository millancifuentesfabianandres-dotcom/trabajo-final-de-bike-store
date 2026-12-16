/*
 * Si abres el HTML con doble clic (file://) el navegador bloquea los módulos
 * de JavaScript y la página queda en blanco. En ese caso mostramos cómo abrirla.
 * Es un script normal (no módulo) para que sí cargue con file://.
 */
if (location.protocol === 'file:') {
  const ruta = decodeURIComponent(location.pathname).split('/frontend/')[1] || '';
  const url = `http://localhost:3000/${ruta}`;

  document.addEventListener('DOMContentLoaded', () => {
    document.body.className = 'login-page';
    document.body.innerHTML = `
      <main class="login-card">
        <h1>Abre la página desde el servidor</h1>
        <p class="muted">Abriste el archivo con doble clic y así el navegador bloquea el JavaScript.</p>
        <ol class="muted" style="margin: 18px 0 24px; padding-left: 20px; line-height: 1.9;">
          <li>En la terminal escribe <strong>Iniciar</strong></li>
          <li>Entra a <a href="${url}">${url}</a></li>
        </ol>
        <a class="btn btn-primary" href="${url}">Ir a la página</a>
      </main>`;
  });
}
