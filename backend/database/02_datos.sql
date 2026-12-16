-- =====================================================================
--  BIKE STORE - 02: Datos iniciales y de prueba
--  Ejecutar DESPUÉS de 01_estructura.sql (sobre la base recién creada).
--
--  Usuarios de prueba:
--    admin@bikestore.com   / Admin123*    (rol admin)
--    cliente@bikestore.com / Cliente123*  (rol cliente)
--  Los demás clientes de prueba también usan Cliente123*
-- =====================================================================

SET NAMES utf8mb4;
USE bikestore;

INSERT INTO roles (id_rol, nombre, descripcion) VALUES
  (1, 'admin',   'Administra productos, usuarios, informes y tablero'),
  (2, 'cliente', 'Compra productos en la tienda');

INSERT INTO usuarios (id_usuario, id_rol, nombres, apellidos, email, telefono, password_hash, fecha_registro) VALUES
  (1, 1, 'Admin',   'BikeStore', 'admin@bikestore.com',      '3000000000', '$2b$10$J9uoHNBa7.wF7pxHJ0LRFujCFYVcrrnnWNRJ0wgABwQRqqpyPfwNO', DATE_SUB(NOW(), INTERVAL 7 MONTH)),
  (2, 2, 'Cliente', 'Demo',      'cliente@bikestore.com',    '3001112233', '$2b$10$t6HMFM6VqLZRTGZCXiaDAedmyBgU6KbFnMcTrwf/zND8Bwpwn0Od6', DATE_SUB(NOW(), INTERVAL 6 MONTH)),
  (3, 2, 'Laura',   'Gómez',     'laura.gomez@correo.com',   '3104567890', '$2b$10$t6HMFM6VqLZRTGZCXiaDAedmyBgU6KbFnMcTrwf/zND8Bwpwn0Od6', DATE_SUB(NOW(), INTERVAL 5 MONTH)),
  (4, 2, 'Carlos',  'Pérez',     'carlos.perez@correo.com',  '3159876543', '$2b$10$t6HMFM6VqLZRTGZCXiaDAedmyBgU6KbFnMcTrwf/zND8Bwpwn0Od6', DATE_SUB(NOW(), INTERVAL 3 MONTH)),
  (5, 2, 'Ana',     'Rodríguez', 'ana.rodriguez@correo.com', '3201234567', '$2b$10$t6HMFM6VqLZRTGZCXiaDAedmyBgU6KbFnMcTrwf/zND8Bwpwn0Od6', DATE_SUB(NOW(), INTERVAL 1 MONTH));

INSERT INTO categorias (id_categoria, nombre, descripcion) VALUES
  (1, 'Ruta',       'Bicicletas livianas para carretera'),
  (2, 'Montaña',    'Bicicletas MTB para trocha y sendero'),
  (3, 'Urbana',     'Bicicletas para moverse por la ciudad'),
  (4, 'Eléctrica',  'Bicicletas con asistencia eléctrica'),
  (5, 'Accesorios', 'Cascos, luces, candados y más'),
  (6, 'Ropa',       'Jerseys, licras y guantes');

-- Fotos libres de Unsplash (unsplash.com). Los productos sin foto muestran un ícono.
INSERT INTO productos (id_producto, id_categoria, nombre, descripcion, precio, stock, imagen_url) VALUES
  (1,  1, 'Trek Domane AL 2',           'Bicicleta de ruta en aluminio, grupo Shimano Claris.', 6500000, 8, 'https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?w=600&q=70&auto=format&fit=crop'),
  (2,  1, 'Specialized Allez Sport',    'Ruta de aluminio, geometría deportiva.',               7200000, 4, 'https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=600&q=70&auto=format&fit=crop'),
  (3,  2, 'Giant Talon 29 2',           'MTB rin 29, suspensión delantera 100 mm.',             3900000, 12, 'https://images.unsplash.com/photo-1575585269294-7d28dd912db8?w=600&q=70&auto=format&fit=crop'),
  (4,  2, 'Scott Aspect 950',           'MTB de entrada, frenos de disco hidráulicos.',         3500000, 3, 'https://images.unsplash.com/photo-1511994298241-608e28f14fde?w=600&q=70&auto=format&fit=crop'),
  (5,  3, 'GW Urbana Zebra 700',        'Bicicleta urbana liviana con guardabarros.',           1450000, 15, 'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?w=600&q=70&auto=format&fit=crop'),
  (6,  4, 'Specialized Turbo Vado 3.0', 'Eléctrica urbana con autonomía de 90 km.',            18900000, 2, 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=600&q=70&auto=format&fit=crop'),
  (7,  5, 'Pedales Shimano SPD',        'Pedales automáticos para MTB.',                         280000, 30, NULL),
  (8,  5, 'Casco Giant Rev Comp',       'Casco de ruta con ventilación.',                        320000, 0, NULL),
  (9,  5, 'Luz LED recargable',         'Kit de luces delantera y trasera USB.',                  95000, 40, NULL),
  (10, 6, 'Jersey Scott RC Team',       'Jersey manga corta, tela transpirable.',                210000, 18, NULL),
  (11, 6, 'Guantes con gel',            'Guantes con almohadillas de gel.',                      150000, 5, NULL);

INSERT INTO estados_pedido (id_estado, nombre, es_venta) VALUES
  (1, 'Pendiente', 0),
  (2, 'Pagado',    1),
  (3, 'Enviado',   1),
  (4, 'Entregado', 1),
  (5, 'Cancelado', 0);

INSERT INTO metodos_pago (id_metodo, nombre) VALUES
  (1, 'Tarjeta de crédito'), (2, 'Tarjeta débito'), (3, 'PSE'), (4, 'Nequi');

-- Fechas relativas a hoy para que el tablero siempre muestre los últimos meses
INSERT INTO pedidos (id_pedido, id_usuario, id_estado, direccion_envio, ciudad, fecha_pedido) VALUES
  (1,  2, 4, 'Calle 10 # 20-30',      'Bogotá',       DATE_SUB(NOW(), INTERVAL 5 MONTH)),
  (2,  3, 4, 'Carrera 45 # 12-08',    'Medellín',     DATE_SUB(NOW(), INTERVAL 5 MONTH)),
  (3,  2, 4, 'Calle 10 # 20-30',      'Bogotá',       DATE_SUB(NOW(), INTERVAL 4 MONTH)),
  (4,  4, 5, 'Avenida 6N # 25-40',    'Cali',         DATE_SUB(NOW(), INTERVAL 4 MONTH)),
  (5,  3, 4, 'Carrera 45 # 12-08',    'Medellín',     DATE_SUB(NOW(), INTERVAL 3 MONTH)),
  (6,  4, 4, 'Avenida 6N # 25-40',    'Cali',         DATE_SUB(NOW(), INTERVAL 3 MONTH)),
  (7,  2, 3, 'Calle 10 # 20-30',      'Bogotá',       DATE_SUB(NOW(), INTERVAL 2 MONTH)),
  (8,  5, 4, 'Transversal 3 # 50-12', 'Barranquilla', DATE_SUB(NOW(), INTERVAL 2 MONTH)),
  (9,  3, 3, 'Carrera 45 # 12-08',    'Medellín',     DATE_SUB(NOW(), INTERVAL 1 MONTH)),
  (10, 5, 2, 'Transversal 3 # 50-12', 'Barranquilla', DATE_SUB(NOW(), INTERVAL 15 DAY)),
  (11, 4, 2, 'Avenida 6N # 25-40',    'Cali',         DATE_SUB(NOW(), INTERVAL 5 DAY)),
  (12, 2, 1, 'Calle 10 # 20-30',      'Bogotá',       DATE_SUB(NOW(), INTERVAL 1 DAY));

INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario) VALUES
  (1, 3, 1, 3900000), (1, 7, 1, 280000),
  (2, 5, 1, 1450000), (2, 9, 2, 95000),
  (3, 10, 2, 210000), (3, 11, 1, 150000),
  (4, 1, 1, 6500000),
  (5, 1, 1, 6500000), (5, 8, 1, 320000),
  (6, 4, 1, 3500000), (6, 9, 1, 95000),
  (7, 6, 1, 18900000),
  (8, 5, 2, 1450000), (8, 9, 2, 95000),
  (9, 2, 1, 7200000), (9, 7, 1, 280000), (9, 10, 1, 210000),
  (10, 3, 1, 3900000),
  (11, 8, 2, 320000), (11, 11, 2, 150000),
  (12, 5, 1, 1450000);

-- El pedido 12 está pendiente, por eso aún no tiene pago
INSERT INTO pagos (id_pago, id_pedido, id_metodo, referencia, estado, fecha_pago) VALUES
  (1,  1,  1, 'SIM-000001', 'aprobado',  DATE_SUB(NOW(), INTERVAL 5 MONTH)),
  (2,  2,  2, 'SIM-000002', 'aprobado',  DATE_SUB(NOW(), INTERVAL 5 MONTH)),
  (3,  3,  3, 'SIM-000003', 'aprobado',  DATE_SUB(NOW(), INTERVAL 4 MONTH)),
  (4,  4,  4, 'SIM-000004', 'rechazado', DATE_SUB(NOW(), INTERVAL 4 MONTH)),
  (5,  5,  1, 'SIM-000005', 'aprobado',  DATE_SUB(NOW(), INTERVAL 3 MONTH)),
  (6,  6,  2, 'SIM-000006', 'aprobado',  DATE_SUB(NOW(), INTERVAL 3 MONTH)),
  (7,  7,  3, 'SIM-000007', 'aprobado',  DATE_SUB(NOW(), INTERVAL 2 MONTH)),
  (8,  8,  4, 'SIM-000008', 'aprobado',  DATE_SUB(NOW(), INTERVAL 2 MONTH)),
  (9,  9,  1, 'SIM-000009', 'aprobado',  DATE_SUB(NOW(), INTERVAL 1 MONTH)),
  (10, 10, 2, 'SIM-000010', 'aprobado',  DATE_SUB(NOW(), INTERVAL 15 DAY)),
  (11, 11, 3, 'SIM-000011', 'aprobado',  DATE_SUB(NOW(), INTERVAL 5 DAY));
