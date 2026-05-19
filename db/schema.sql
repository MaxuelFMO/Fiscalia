-- schema.sql
-- Base de Datos Relacional para Sistema de Gestión de Carpetas Fiscales (SQLite)
-- Archivo Central - Control de Carpetas Fiscales

PRAGMA foreign_keys = ON;

-- ==========================================
-- MODULO 1: SEGURIDAD
-- ==========================================
CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT
);

CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    rol_id INTEGER NOT NULL,
    activo BOOLEAN DEFAULT 1,
    creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (rol_id) REFERENCES roles(id)
);

-- ==========================================
-- MODULO 2: CONFIGURACIÓN - DEPENDENCIAS
-- ==========================================
CREATE TABLE IF NOT EXISTS fiscalias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    estado BOOLEAN DEFAULT 1
);

CREATE TABLE IF NOT EXISTS despachos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre VARCHAR(100) NOT NULL,
    fiscalia_id INTEGER NOT NULL,
    estado BOOLEAN DEFAULT 1,
    FOREIGN KEY (fiscalia_id) REFERENCES fiscalias(id)
);

-- ==========================================
-- MODULO 3: CARPETAS FISCALES - ARCHIVO CENTRAL
-- ==========================================
CREATE TABLE IF NOT EXISTS carpetas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo_carpeta VARCHAR(50) NOT NULL UNIQUE,
    imputado VARCHAR(200),
    agraviado VARCHAR(200),
    delito VARCHAR(200),
    fiscalia_id INTEGER NOT NULL,
    despacho_id INTEGER NOT NULL,
    estado_fiscal VARCHAR(100),
    responsable VARCHAR(200),
    folios INTEGER DEFAULT 0,
    correo_electronico VARCHAR(200),
    estado_archivo VARCHAR(30) DEFAULT 'ARCHIVO CENTRAL',
    registrado_por INTEGER NOT NULL,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (fiscalia_id) REFERENCES fiscalias(id),
    FOREIGN KEY (despacho_id) REFERENCES despachos(id),
    FOREIGN KEY (registrado_por) REFERENCES usuarios(id)
);

-- ==========================================
-- MODULO 4: PRÉSTAMOS Y DEVOLUCIONES
-- ==========================================
CREATE TABLE IF NOT EXISTS prestamos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    carpeta_id INTEGER NOT NULL,
    fiscalia_solicitante VARCHAR(200),
    solicitante VARCHAR(200),
    motivo_prestamo TEXT,
    registrado_por INTEGER NOT NULL,
    fecha_prestamo DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_devolucion_esperada DATETIME NOT NULL,
    fecha_devolucion_real DATETIME,
    estado VARCHAR(20) DEFAULT 'PENDIENTE',
    observaciones TEXT,
    FOREIGN KEY (carpeta_id) REFERENCES carpetas(id),
    FOREIGN KEY (registrado_por) REFERENCES usuarios(id)
);

-- ==========================================
-- MODULO 5: HISTORIAL DE MOVIMIENTOS
-- ==========================================
CREATE TABLE IF NOT EXISTS auditoria (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entidad VARCHAR(50) NOT NULL,
    entidad_id INTEGER NOT NULL,
    accion VARCHAR(50) NOT NULL,
    usuario_id INTEGER NOT NULL,
    fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    detalles TEXT,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- ==========================================
-- MODULO 6: NOTIFICACIONES
-- ==========================================
CREATE TABLE IF NOT EXISTS notificaciones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    mensaje TEXT NOT NULL,
    estado VARCHAR(20) DEFAULT 'NO_LEIDO',
    fecha_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);
