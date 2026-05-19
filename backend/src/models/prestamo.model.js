const { getDB } = require('../db');

const PrestamoModel = {
  findAll({ estado, carpeta_id, page = 1, limit = 20 } = {}) {
    let q = `
      SELECT p.*, c.codigo_carpeta, c.imputado, c.responsable, c.correo_electronico,
        f.nombre as fiscalia_carpeta,
        CASE
          WHEN p.estado = 'DEVUELTO' THEN 0
          ELSE CAST(julianday(p.fecha_devolucion_esperada) - julianday('now') AS INTEGER)
        END as dias_restantes
      FROM prestamos p
      JOIN carpetas c ON p.carpeta_id = c.id
      JOIN fiscalias f ON c.fiscalia_id = f.id
      WHERE 1=1
    `;
    const params = [];
    if (estado)     { q += ' AND p.estado = ?';     params.push(estado); }
    if (carpeta_id) { q += ' AND p.carpeta_id = ?'; params.push(carpeta_id); }

    const countRow = getDB().prepare(`SELECT COUNT(*) as t FROM (${q})`).get(params);
    const total = countRow ? countRow.t : 0;

    q += ' ORDER BY p.fecha_prestamo DESC LIMIT ? OFFSET ?';
    params.push(limit, (page - 1) * limit);

    const data = getDB().prepare(q).all(params);
    const enriched = data.map(p => ({
      ...p,
      alerta_color: p.estado === 'DEVUELTO' ? 'gray' :
                    p.dias_restantes <= 0 ? 'red' :
                    p.dias_restantes <= 3 ? 'green' :
                    p.dias_restantes <= 5 ? 'yellow' :
                    p.dias_restantes <= 10 ? 'red' : 'gray'
    }));

    return { data: enriched, total, page };
  },

  findById(id) {
    return getDB().prepare(`
      SELECT p.*, c.codigo_carpeta, c.imputado, c.estado_archivo,
        f.nombre as fiscalia_carpeta
      FROM prestamos p
      JOIN carpetas c ON p.carpeta_id = c.id
      JOIN fiscalias f ON c.fiscalia_id = f.id
      WHERE p.id = ?
    `).get([id]);
  },

  findPrestamosPendientes() {
    return getDB().prepare(`
      SELECT p.*, c.codigo_carpeta, c.correo_electronico, c.responsable,
        CAST(julianday(p.fecha_devolucion_esperada) - julianday('now') AS INTEGER) as dias_restantes
      FROM prestamos p
      JOIN carpetas c ON p.carpeta_id = c.id
      WHERE p.estado = 'PENDIENTE'
      ORDER BY p.fecha_devolucion_esperada ASC
    `).all();
  },

  create({ carpeta_id, fiscalia_solicitante, solicitante, motivo_prestamo, registrado_por, fecha_devolucion_esperada, observaciones }) {
    const info = getDB().prepare(`
      INSERT INTO prestamos (carpeta_id, fiscalia_solicitante, solicitante, motivo_prestamo, registrado_por, fecha_devolucion_esperada, observaciones)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run([carpeta_id, fiscalia_solicitante, solicitante, motivo_prestamo, registrado_por, fecha_devolucion_esperada, observaciones]);
    return { id: info.lastInsertRowid };
  },

  devolver(id, observaciones) {
    getDB().prepare(`
      UPDATE prestamos SET estado = 'DEVUELTO', fecha_devolucion_real = CURRENT_TIMESTAMP,
      observaciones = COALESCE(?, observaciones) WHERE id = ?
    `).run([observaciones || null, id]);
  },

  marcarVencidos() {
    const result = getDB().prepare(`
      UPDATE prestamos SET estado = 'VENCIDO'
      WHERE estado = 'PENDIENTE' AND fecha_devolucion_esperada < CURRENT_TIMESTAMP
    `).run();
    return result.changes;
  },

  getAlertasPendientes() {
    return getDB().prepare(`
      SELECT p.id, p.estado, c.codigo_carpeta, c.correo_electronico, c.responsable as solicitante_nombre,
        p.solicitante,
        CAST(julianday(p.fecha_devolucion_esperada) - julianday('now') AS INTEGER) as dias_restantes
      FROM prestamos p
      JOIN carpetas c ON p.carpeta_id = c.id
      WHERE p.estado = 'PENDIENTE'
        AND CAST(julianday(p.fecha_devolucion_esperada) - julianday('now') AS INTEGER) IN (5, 10)
    `).all();
  }
};

module.exports = PrestamoModel;
