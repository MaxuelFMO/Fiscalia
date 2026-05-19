const { getDB } = require('../db');

const AuditoriaModel = {
  registrar({ entidad, entidad_id, accion, usuario_id, detalles }) {
    const info = getDB().prepare(`
      INSERT INTO auditoria (entidad, entidad_id, accion, usuario_id, detalles)
      VALUES (?, ?, ?, ?, ?)
    `).run([entidad, entidad_id, accion, usuario_id, typeof detalles === 'string' ? detalles : JSON.stringify(detalles)]);
    return { id: info.lastInsertRowid };
  },

  findAll({ entidad, entidad_id, usuario_id, accion, desde, hasta, page = 1, limit = 50 } = {}) {
    let q = `
      SELECT a.*, u.username
      FROM auditoria a LEFT JOIN usuarios u ON a.usuario_id = u.id
      WHERE 1=1
    `;
    const params = [];
    if (entidad)    { q += ' AND a.entidad = ?';     params.push(entidad); }
    if (entidad_id) { q += ' AND a.entidad_id = ?';  params.push(entidad_id); }
    if (usuario_id) { q += ' AND a.usuario_id = ?';  params.push(usuario_id); }
    if (accion)     { q += ' AND a.accion = ?';      params.push(accion); }
    if (desde)      { q += ' AND a.fecha_hora >= ?'; params.push(desde); }
    if (hasta)      { q += ' AND a.fecha_hora <= ?'; params.push(hasta); }

    const countRow = getDB().prepare(`SELECT COUNT(*) as t FROM (${q})`).get(params);
    const total = countRow ? countRow.t : 0;

    q += ' ORDER BY a.fecha_hora DESC LIMIT ? OFFSET ?';
    params.push(limit, (page - 1) * limit);

    return { data: getDB().prepare(q).all(params), total, page };
  },

  /**
   * Obtener historial completo de movimientos de una carpeta específica
   */
  findByCarpeta(carpeta_id) {
    return getDB().prepare(`
      SELECT a.*, u.username
      FROM auditoria a
      LEFT JOIN usuarios u ON a.usuario_id = u.id
      WHERE a.entidad = 'carpetas' AND a.entidad_id = ?
      ORDER BY a.fecha_hora DESC
    `).all([carpeta_id]);
  }
};

module.exports = AuditoriaModel;
