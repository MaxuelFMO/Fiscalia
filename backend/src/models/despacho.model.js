const { getDB } = require('../db');

const DespachoModel = {
  findAll() {
    return getDB().prepare('SELECT d.*, f.nombre as fiscalia FROM despachos d JOIN fiscalias f ON d.fiscalia_id = f.id WHERE d.estado = 1').all();
  },
  findByFiscalia(fid) {
    return getDB().prepare('SELECT * FROM despachos WHERE fiscalia_id = ? AND estado = 1').all([fid]);
  },
  findById(id) {
    return getDB().prepare('SELECT * FROM despachos WHERE id = ?').get([id]);
  },
  create({ nombre, fiscalia_id }) {
    const info = getDB().prepare('INSERT INTO despachos (nombre, fiscalia_id) VALUES (?, ?)').run([nombre, fiscalia_id]);
    return { id: info.lastInsertRowid };
  },
  update(id, { nombre, estado }) {
    getDB().prepare('UPDATE despachos SET nombre=?, estado=? WHERE id=?').run([nombre, estado, id]);
  }
};

module.exports = DespachoModel;
