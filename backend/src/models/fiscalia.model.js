const { getDB } = require('../db');

const FiscaliaModel = {
  findAll()    { return getDB().prepare('SELECT * FROM fiscalias WHERE estado = 1').all(); },
  findById(id) { return getDB().prepare('SELECT * FROM fiscalias WHERE id = ?').get([id]); },
  create({ nombre, descripcion }) {
    const info = getDB().prepare('INSERT INTO fiscalias (nombre, descripcion) VALUES (?, ?)').run([nombre, descripcion]);
    return { id: info.lastInsertRowid };
  },
  update(id, { nombre, descripcion, estado }) {
    getDB().prepare('UPDATE fiscalias SET nombre=?, descripcion=?, estado=? WHERE id=?').run([nombre, descripcion, estado, id]);
  }
};

module.exports = FiscaliaModel;
