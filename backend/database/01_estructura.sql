-- =====================================================================
--  BIKE STORE - 01: Estructura de la base de datos (MySQL 8+)
--  Normalizada hasta Tercera Forma Normal (3FN). Sin datos.
--
--  ⚠ ADVERTENCIA: BORRA y vuelve a crear la base de datos "bikestore".
--
--  Orden de ejecución:
--    1. 01_estructura.sql  (este archivo)
--    2. 02_datos.sql       (datos iniciales y de prueba)
-- =====================================================================

SET NAMES utf8mb4;

DROP DATABASE IF EXISTS bikestore;
CREATE DATABASE bikestore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bikestore;

-- ---------------------------------------------------------------------
--  1. SEGURIDAD: roles y usuarios
-- ---------------------------------------------------------------------
CREATE TABLE roles (
  id_rol      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(30)  NOT NULL UNIQUE,
  descripcion VARCHAR(150) NULL
) ENGINE=InnoDB;

CREATE TABLE usuarios (
  id_usuario          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_rol              INT UNSIGNED NOT NULL,
  nombres             VARCHAR(60)  NOT NULL,
  apellidos           VARCHAR(60)  NOT NULL,
  email               VARCHAR(120) NOT NULL UNIQUE,
  telefono            VARCHAR(20)  NULL,
  password_hash       VARCHAR(255) NOT NULL,
  activo              TINYINT(1)   NOT NULL DEFAULT 1,
  fecha_registro      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuarios_rol FOREIGN KEY (id_rol) REFERENCES roles (id_rol)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
--  2. CATÁLOGO: categorías y productos
-- ---------------------------------------------------------------------
CREATE TABLE categorias (
  id_categoria INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(60)  NOT NULL UNIQUE,
  descripcion  VARCHAR(255) NULL
) ENGINE=InnoDB;

CREATE TABLE productos (
  id_producto         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_categoria        INT UNSIGNED  NOT NULL,
  nombre              VARCHAR(120)  NOT NULL,
  descripcion         TEXT          NULL,
  precio              DECIMAL(12,2) NOT NULL,
  stock               INT UNSIGNED  NOT NULL DEFAULT 0,
  imagen_url          TEXT          NULL,  -- link http(s) o imagen copiada (data:image)
  activo              TINYINT(1)    NOT NULL DEFAULT 1,
  fecha_creacion      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_productos_precio CHECK (precio >= 0),
  CONSTRAINT fk_productos_categoria FOREIGN KEY (id_categoria) REFERENCES categorias (id_categoria)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
--  3. PEDIDOS Y PAGOS SIMULADOS (HU 05)
--     El carrito (HU 02) vive en el navegador (localStorage) hasta que
--     el cliente paga; al pagar se convierte en un pedido.
--     El total del pedido NO se guarda (sería un dato derivado):
--     se calcula desde detalle_pedido con la vista v_pedidos_totales.
-- ---------------------------------------------------------------------
CREATE TABLE estados_pedido (
  id_estado INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(30) NOT NULL UNIQUE,
  es_venta  TINYINT(1)  NOT NULL DEFAULT 0  -- 1 = el pedido cuenta como venta
) ENGINE=InnoDB;

CREATE TABLE metodos_pago (
  id_metodo INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(40) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE pedidos (
  id_pedido       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_usuario      INT UNSIGNED NOT NULL,
  id_estado       INT UNSIGNED NOT NULL,
  direccion_envio VARCHAR(200) NOT NULL,
  ciudad          VARCHAR(80)  NOT NULL,
  fecha_pedido    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pedidos_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario),
  CONSTRAINT fk_pedidos_estado  FOREIGN KEY (id_estado)  REFERENCES estados_pedido (id_estado)
) ENGINE=InnoDB;

-- precio_unitario = precio del producto en el momento de la compra (histórico)
CREATE TABLE detalle_pedido (
  id_pedido       INT UNSIGNED  NOT NULL,
  id_producto     INT UNSIGNED  NOT NULL,
  cantidad        INT UNSIGNED  NOT NULL,
  precio_unitario DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (id_pedido, id_producto),
  CONSTRAINT chk_detalle_cantidad CHECK (cantidad > 0),
  CONSTRAINT chk_detalle_precio   CHECK (precio_unitario >= 0),
  CONSTRAINT fk_detalle_pedido   FOREIGN KEY (id_pedido)   REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  CONSTRAINT fk_detalle_producto FOREIGN KEY (id_producto) REFERENCES productos (id_producto)
) ENGINE=InnoDB;

CREATE TABLE pagos (
  id_pago    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_pedido  INT UNSIGNED NOT NULL UNIQUE,
  id_metodo  INT UNSIGNED NOT NULL,
  referencia VARCHAR(40)  NOT NULL UNIQUE,
  estado     ENUM('aprobado','rechazado') NOT NULL,
  fecha_pago DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pagos_pedido FOREIGN KEY (id_pedido) REFERENCES pedidos (id_pedido) ON DELETE CASCADE,
  CONSTRAINT fk_pagos_metodo FOREIGN KEY (id_metodo) REFERENCES metodos_pago (id_metodo)
) ENGINE=InnoDB;

-- Índices para filtros y reportes
CREATE INDEX idx_productos_activo ON productos (activo);
CREATE INDEX idx_pedidos_fecha    ON pedidos (fecha_pedido);

-- ---------------------------------------------------------------------
--  4. VISTAS
-- ---------------------------------------------------------------------
CREATE VIEW v_pedidos_totales AS
SELECT p.id_pedido,
       SUM(d.cantidad)                     AS unidades,
       SUM(d.cantidad * d.precio_unitario) AS total
FROM pedidos p
JOIN detalle_pedido d ON d.id_pedido = p.id_pedido
GROUP BY p.id_pedido;
