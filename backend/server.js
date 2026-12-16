require('dotenv').config({ quiet: true });

const app = require('./src/app');
const { testConnection } = require('./src/config/db');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await testConnection();
    console.log(`✔ Conectado a MySQL (base de datos: ${process.env.DB_NAME})`);
  } catch (error) {
    console.error('✖ No se pudo conectar a MySQL:', error.message);
    console.error('  Revisa el archivo .env y que hayas ejecutado database/01_estructura.sql y 02_datos.sql');
    process.exit(1);
  }

  const server = app.listen(PORT, (error) => {
    if (error) return; // lo maneja server.on('error')
    console.log(`✔ Servidor en http://localhost:${PORT}`);
    console.log(`  Tienda:      http://localhost:${PORT}/`);
    console.log(`  Panel admin: http://localhost:${PORT}/admin/`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`✖ El puerto ${PORT} ya está en uso. ¿Ya tienes el servidor abierto en otra terminal?`);
    } else {
      console.error('✖ Error del servidor:', error.message);
    }
    process.exit(1);
  });
}

start();
