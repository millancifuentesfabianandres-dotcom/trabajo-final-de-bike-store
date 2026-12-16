const path = require('path');
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth.routes');
const catalogoRoutes = require('./routes/catalogo.routes');
const pedidosRoutes = require('./routes/pedidos.routes');
const categoriasRoutes = require('./routes/categorias.routes');
const productosRoutes = require('./routes/productos.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const reportesRoutes = require('./routes/reportes.routes');
const { notFound, errorHandler } = require('./middlewares/error.middleware');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' })); // 1mb para permitir imágenes copiadas (data:image)

// ---------- Rutas principales de la API ----------
// Sesión y tienda
app.use('/api/auth', authRoutes);
app.use('/api/catalogo', catalogoRoutes);
app.use('/api/pedidos', pedidosRoutes);

// Panel administrativo (solo admin)
app.use('/api/categorias', categoriasRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api', notFound);

// Frontend (html, css y js estáticos)
app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

// Manejo centralizado de errores (Express 5 envía aquí los errores de funciones async)
app.use(errorHandler);

module.exports = app;
