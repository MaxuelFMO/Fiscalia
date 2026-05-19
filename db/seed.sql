-- ==========================================================
-- SEED DE DATOS DE DEMOSTRACIÓN
-- Sistema de Gestión de Carpetas Fiscales - Archivo Central
--
-- Credenciales de acceso demo:
--   admin    / Admin2026!
--   fiscal1  / Demo2026!
--   archivo1 / Demo2026!
-- ==========================================================

PRAGMA foreign_keys = ON;

-- ----------------------------------------------------------
-- ROLES
-- ----------------------------------------------------------
INSERT OR IGNORE INTO roles (id, nombre, descripcion) VALUES
  (1, 'ADMINISTRADOR',  'Acceso total al sistema'),
  (2, 'FISCAL',         'Gestión de carpetas y préstamos'),
  (3, 'ARCHIVISTA',     'Control del archivo físico'),
  (4, 'CONSULTOR',      'Solo lectura de carpetas');

-- ----------------------------------------------------------
-- USUARIOS
-- ----------------------------------------------------------
INSERT OR IGNORE INTO usuarios (id, username, password_hash, email, rol_id, activo) VALUES
  (1, 'admin',    'Admin2026!', 'admin@fiscalia.gob',     1, 1),
  (2, 'fiscal1',  'Demo2026!',  'fiscal1@fiscalia.gob',   2, 1),
  (3, 'fiscal2',  'Demo2026!',  'fiscal2@fiscalia.gob',   2, 1),
  (4, 'archivo1', 'Demo2026!',  'archivo1@fiscalia.gob',  3, 1),
  (5, 'consultor','Demo2026!',  'consultor@fiscalia.gob', 4, 1);

-- ----------------------------------------------------------
-- FISCALÍAS (Dependencias)
-- ----------------------------------------------------------
INSERT OR IGNORE INTO fiscalias (id, nombre, descripcion, estado) VALUES
  (1, '4FPPC HYO',           '4ta Fiscalía Provincial Penal Corporativa de Huancayo', 1),
  (2, '1FPPC HYO',           '1ra Fiscalía Provincial Penal Corporativa de Huancayo', 1),
  (3, '2FPPC HYO',           '2da Fiscalía Provincial Penal Corporativa de Huancayo', 1),
  (4, 'FPCF HYO',            'Fiscalía Provincial Contra la Criminalidad de Huancayo', 1);

-- ----------------------------------------------------------
-- DESPACHOS
-- ----------------------------------------------------------
INSERT OR IGNORE INTO despachos (id, nombre, fiscalia_id, estado) VALUES
  (1,  '3D',              1, 1),
  (2,  '1D',              1, 1),
  (3,  '2D',              1, 1),
  (4,  '1D',              2, 1),
  (5,  '2D',              2, 1),
  (6,  '1D',              3, 1),
  (7,  '2D',              3, 1),
  (8,  '1D',              4, 1);

-- ----------------------------------------------------------
-- CARPETAS FISCALES
-- ----------------------------------------------------------
INSERT OR IGNORE INTO carpetas (id, codigo_carpeta, imputado, agraviado, delito, fiscalia_id, despacho_id, estado_fiscal, responsable, folios, correo_electronico, estado_archivo, registrado_por) VALUES
  (1,  '01 12-2026',
       'JUAN PEREZ QUIJADA', 'ROSA CARDENAS PONCE', 'ROBO SIMPLE',
       1, 1, 'CONSENTIDO', 'MILAGROS AMAYA LINARES', 200,
       'mila@gmail.com', 'ARCHIVO CENTRAL', 4),
  (2,  '02 12-2026',
       'CARLOS LOPEZ MENDOZA', 'MARIA GUTIERREZ SILVA', 'HURTO AGRAVADO',
       1, 2, 'EN TRAMITE', 'MILAGROS AMAYA LINARES', 150,
       'mila@gmail.com', 'ARCHIVO CENTRAL', 4),
  (3,  '03 12-2026',
       'PEDRO RUIZ SANCHEZ', 'EMPRESA INVERSIONES XYZ', 'ESTAFA',
       2, 4, 'CONSENTIDO', 'JORGE RAMIREZ FLORES', 320,
       'jorge.ramirez@fiscalia.gob', 'PRESTADO', 4),
  (4,  '04 12-2026',
       'ANA TORRES GARCIA', 'LUCIA FERNANDEZ DIAZ', 'LESIONES LEVES',
       2, 5, 'ARCHIVADO', 'JORGE RAMIREZ FLORES', 85,
       'jorge.ramirez@fiscalia.gob', 'ARCHIVO CENTRAL', 4),
  (5,  '05 12-2026',
       'ROBERTO CHAVEZ LUNA', 'EL ESTADO', 'TRAFICO DE DROGAS',
       3, 6, 'EN TRAMITE', 'CARMEN VASQUEZ RIOS', 450,
       'carmen.vasquez@fiscalia.gob', 'ARCHIVO CENTRAL', 1),
  (6,  '06 12-2026',
       'MIGUEL DIAZ RAMOS', 'BANCO CONTINENTAL', 'FRAUDE BANCARIO',
       3, 7, 'CONSENTIDO', 'CARMEN VASQUEZ RIOS', 280,
       'carmen.vasquez@fiscalia.gob', 'PRESTADO', 4),
  (7,  '07 11-2025',
       'JOSE MARTINEZ VERA', 'ROSA PAREDES SOTO', 'VIOLENCIA FAMILIAR',
       4, 8, 'CONSENTIDO', 'LUIS MONTES AGUILAR', 190,
       'luis.montes@fiscalia.gob', 'DESARCHIVADO', 4),
  (8,  '08 12-2026',
       'DIEGO SILVA QUISPE', 'MUNICIPALIDAD PROVINCIAL', 'PECULADO',
       1, 3, 'EN TRAMITE', 'MILAGROS AMAYA LINARES', 520,
       'mila@gmail.com', 'ARCHIVO CENTRAL', 4),
  (9,  '09 12-2026',
       'SARA MENDEZ TAPIA', 'JUANA HUAMAN CCAPA', 'APROPIACION ILICITA',
       4, 8, 'EN TRAMITE', 'LUIS MONTES AGUILAR', 110,
       'luis.montes@fiscalia.gob', 'ARCHIVO CENTRAL', 1),
  (10, '10 12-2026',
       'VICTOR HUAMAN RIOS', 'COMERCIAL LOS ANDES', 'ESTAFA AGRAVADA',
       2, 4, 'CONSENTIDO', 'JORGE RAMIREZ FLORES', 175,
       'jorge.ramirez@fiscalia.gob', 'ARCHIVO CENTRAL', 4);

-- ----------------------------------------------------------
-- PRÉSTAMOS
-- ----------------------------------------------------------
INSERT OR IGNORE INTO prestamos (id, carpeta_id, fiscalia_solicitante, solicitante, motivo_prestamo, registrado_por, fecha_prestamo, fecha_devolucion_esperada, fecha_devolucion_real, estado, observaciones) VALUES
  -- Préstamos activos (PENDIENTE)
  (1, 3, '2FPPC HYO', 'JORGE RAMIREZ FLORES', 'COPIA DE ACTUADOS',
       4, datetime('now', '-2 days'), datetime('now', '+3 days'), NULL, 'PENDIENTE', 'Requerida para audiencia oral'),
  (2, 6, '1FPPC HYO', 'FISCAL ADJUNTO PEREZ', 'REVISION DE EXPEDIENTE',
       4, datetime('now', '-1 days'), datetime('now', '+8 days'), NULL, 'PENDIENTE', 'Revisión por fiscal titular'),

  -- Préstamo devuelto
  (3, 4, '4FPPC HYO', 'MILAGROS AMAYA LINARES', 'DILIGENCIA FISCAL',
       4, datetime('now', '-20 days'), datetime('now', '-14 days'), datetime('now', '-15 days'), 'DEVUELTO', 'Devuelta en tiempo'),
  (4, 1, '4FPPC HYO', 'MILAGROS AMAYA LINARES', 'COPIA CERTIFICADA',
       4, datetime('now', '-30 days'), datetime('now', '-24 days'), datetime('now', '-23 days'), 'DEVUELTO', 'Devuelta correctamente');

-- ----------------------------------------------------------
-- AUDITORÍA (historial de movimientos)
-- ----------------------------------------------------------
INSERT OR IGNORE INTO auditoria (entidad, entidad_id, accion, usuario_id, fecha_hora, detalles) VALUES
  ('carpetas', 1,  'INGRESO',        4, datetime('now', '-25 days'), 'Ingreso al Archivo Central - Carpeta 01 12-2026'),
  ('carpetas', 2,  'INGRESO',        4, datetime('now', '-24 days'), 'Ingreso al Archivo Central - Carpeta 02 12-2026'),
  ('carpetas', 3,  'INGRESO',        4, datetime('now', '-23 days'), 'Ingreso al Archivo Central - Carpeta 03 12-2026'),
  ('carpetas', 3,  'PRESTAMO',       4, datetime('now', '-2 days'),  'Préstamo a JORGE RAMIREZ FLORES - Motivo: COPIA DE ACTUADOS'),
  ('carpetas', 4,  'INGRESO',        4, datetime('now', '-22 days'), 'Ingreso al Archivo Central - Carpeta 04 12-2026'),
  ('carpetas', 4,  'PRESTAMO',       4, datetime('now', '-20 days'), 'Préstamo a MILAGROS AMAYA LINARES - Motivo: DILIGENCIA FISCAL'),
  ('carpetas', 4,  'DEVOLUCION',     4, datetime('now', '-15 days'), 'Devolución verificada - Folios completos'),
  ('carpetas', 1,  'PRESTAMO',       4, datetime('now', '-30 days'), 'Préstamo a MILAGROS AMAYA LINARES - Motivo: COPIA CERTIFICADA'),
  ('carpetas', 1,  'DEVOLUCION',     4, datetime('now', '-23 days'), 'Devolución verificada - Folios completos'),
  ('carpetas', 6,  'INGRESO',        4, datetime('now', '-10 days'), 'Ingreso al Archivo Central - Carpeta 06 12-2026'),
  ('carpetas', 6,  'PRESTAMO',       4, datetime('now', '-1 days'),  'Préstamo a FISCAL ADJUNTO PEREZ - Motivo: REVISION DE EXPEDIENTE'),
  ('carpetas', 7,  'INGRESO',        4, datetime('now', '-60 days'), 'Ingreso al Archivo Central - Carpeta 07 11-2025'),
  ('carpetas', 7,  'DESARCHIVAMIENTO', 1, datetime('now', '-5 days'),  'Desarchivamiento solicitado por despacho fiscal'),
  ('usuarios', 2,  'CREAR',          1, datetime('now', '-30 days'), 'Usuario fiscal1 creado por admin'),
  ('usuarios', 3,  'CREAR',          1, datetime('now', '-30 days'), 'Usuario fiscal2 creado por admin');

-- ----------------------------------------------------------
-- NOTIFICACIONES
-- ----------------------------------------------------------
INSERT OR IGNORE INTO notificaciones (usuario_id, tipo, mensaje, estado) VALUES
  (2, 'RECORDATORIO_DEVOLUCION', 'Recordatorio: 3 días para devolver carpeta 03 12-2026', 'NO_LEIDO'),
  (4, 'SISTEMA', 'Bienvenido al sistema de carpetas fiscales - Archivo Central', 'LEIDO'),
  (1, 'SISTEMA', 'Sistema iniciado correctamente - datos de demo cargados', 'LEIDO');
