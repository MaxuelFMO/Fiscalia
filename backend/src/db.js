const { Database } = require('node-sqlite3-wasm');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH
  ? process.env.DB_PATH.replace(/\\/g, '/')
  : path.join(__dirname, '../../db/fiscal_db.sqlite').replace(/\\/g, '/');

// Clean up stale lock folder if it exists on startup
const lockPath = DB_PATH + '.lock';
if (fs.existsSync(lockPath)) {
  try {
    fs.rmSync(lockPath, { recursive: true, force: true });
    console.log(`[DB] Stale database lock folder cleared: ${lockPath}`);
  } catch (err) {
    console.warn(`[DB WARNING] Could not clear stale lock folder: ${err.message}`);
  }
}

let db;

/**
 * Inicializa la base de datos: si no existe el archivo, crea el schema + seed.
 * Si ya existe, simplemente abre la conexión.
 */
const initDB = () => {
  const dbExists = fs.existsSync(DB_PATH);

  // Asegurar que el directorio padre existe
  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
    console.log(`[DB] Directorio creado: ${dbDir}`);
  }

  db = new Database(DB_PATH);
  db.exec('PRAGMA busy_timeout = 5000');
  db.exec('PRAGMA foreign_keys = ON');

  if (!dbExists) {
    console.log('[DB] Base de datos no encontrada. Creando schema y datos iniciales...');

    // Leer y ejecutar schema.sql
    const schemaPath = path.join(__dirname, '../../db/schema.sql').replace(/\\/g, '/');
    if (fs.existsSync(schemaPath)) {
      const schema = fs.readFileSync(schemaPath, 'utf-8');
      db.exec(schema);
      console.log('[DB] Schema creado exitosamente.');
    } else {
      console.error(`[DB ERROR] No se encontró schema.sql en: ${schemaPath}`);
    }

    // Leer y ejecutar seed.sql
    const seedPath = path.join(__dirname, '../../db/seed.sql').replace(/\\/g, '/');
    if (fs.existsSync(seedPath)) {
      const seed = fs.readFileSync(seedPath, 'utf-8');
      db.exec(seed);
      console.log('[DB] Datos iniciales (seed) cargados exitosamente.');
    } else {
      console.warn(`[DB WARNING] No se encontró seed.sql en: ${seedPath}`);
    }

    console.log('[DB] Base de datos inicializada correctamente.');
  } else {
    console.log('[DB] Base de datos existente detectada. Conexión establecida.');
  }

  return db;
};

const getDB = () => {
  if (!db) {
    initDB();
  }
  return db;
};

module.exports = { getDB, initDB };
