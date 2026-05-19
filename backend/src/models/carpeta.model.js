const { getDB } = require('../db');

const CarpetaModel = {
  findAll({ busqueda, estado_archivo, fiscalia_id, despacho_id, page = 1, limit = 20 } = {}) {
    let q = `
      SELECT c.*, f.nombre as fiscalia, d.nombre as despacho
      FROM carpetas c
      JOIN fiscalias f ON c.fiscalia_id = f.id
      JOIN despachos d ON c.despacho_id = d.id
      WHERE 1=1
    `;
    const params = [];
    if (busqueda) {
      q += ' AND (c.codigo_carpeta LIKE ? OR c.imputado LIKE ? OR c.agraviado LIKE ? OR c.responsable LIKE ? OR c.delito LIKE ?)';
      params.push(`%${busqueda}%`, `%${busqueda}%`, `%${busqueda}%`, `%${busqueda}%`, `%${busqueda}%`);
    }
    if (estado_archivo) { q += ' AND c.estado_archivo = ?'; params.push(estado_archivo); }
    if (fiscalia_id)    { q += ' AND c.fiscalia_id = ?';    params.push(fiscalia_id); }
    if (despacho_id)    { q += ' AND c.despacho_id = ?';    params.push(despacho_id); }

    const countRow = getDB().prepare(`SELECT COUNT(*) as total FROM (${q})`).get(params);
    const total = countRow ? countRow.total : 0;

    q += ' ORDER BY c.fecha_registro DESC LIMIT ? OFFSET ?';
    params.push(limit, (page - 1) * limit);

    return { data: getDB().prepare(q).all(params), total, page, limit };
  },

  findById(id) {
    return getDB().prepare(`
      SELECT c.*, f.nombre as fiscalia, d.nombre as despacho
      FROM carpetas c
      JOIN fiscalias f ON c.fiscalia_id = f.id
      JOIN despachos d ON c.despacho_id = d.id
      WHERE c.id = ?
    `).get([id]);
  },

  findByCodigo(codigo_carpeta) {
    return getDB().prepare('SELECT * FROM carpetas WHERE codigo_carpeta = ?').get([codigo_carpeta]);
  },

  create({ codigo_carpeta, imputado, agraviado, delito, fiscalia_id, despacho_id, estado_fiscal, responsable, folios, correo_electronico, registrado_por }) {
    const info = getDB().prepare(`
      INSERT INTO carpetas (codigo_carpeta, imputado, agraviado, delito, fiscalia_id, despacho_id, estado_fiscal, responsable, folios, correo_electronico, registrado_por)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run([codigo_carpeta, imputado, agraviado, delito, fiscalia_id, despacho_id, estado_fiscal, responsable, folios || 0, correo_electronico, registrado_por]);
    return { id: info.lastInsertRowid };
  },

  updateEstadoArchivo(id, estado_archivo) {
    getDB().prepare('UPDATE carpetas SET estado_archivo = ? WHERE id = ?').run([estado_archivo, id]);
  },

  update(id, { imputado, agraviado, delito, fiscalia_id, despacho_id, estado_fiscal, responsable, folios, correo_electronico }) {
    getDB().prepare(`
      UPDATE carpetas SET imputado = ?, agraviado = ?, delito = ?, fiscalia_id = ?, despacho_id = ?,
      estado_fiscal = ?, responsable = ?, folios = ?, correo_electronico = ?
      WHERE id = ?
    `).run([imputado, agraviado, delito, fiscalia_id, despacho_id, estado_fiscal, responsable, folios, correo_electronico, id]);
  },

  countByEstado() {
    return getDB().prepare(`
      SELECT estado_archivo, COUNT(*) as total FROM carpetas GROUP BY estado_archivo
    `).all();
  }
};

module.exports = CarpetaModel;
