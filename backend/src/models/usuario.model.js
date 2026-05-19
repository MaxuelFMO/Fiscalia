const { getDB } = require('../db');

const UsuarioModel = {
  findByUsername(username) {
    return getDB().prepare('SELECT * FROM usuarios WHERE username = ?').get([username]);
  },
  findById(id) {
    return getDB().prepare(`
      SELECT u.id, u.username, u.email, u.activo, u.creado_en, r.nombre as rol
      FROM usuarios u JOIN roles r ON u.rol_id = r.id WHERE u.id = ?
    `).get([id]);
  },
  findAll() {
    return getDB().prepare(`
      SELECT u.id, u.username, u.email, u.activo, u.creado_en, r.nombre as rol
      FROM usuarios u JOIN roles r ON u.rol_id = r.id
    `).all();
  },
  create({ username, password_hash, email, rol_id }) {
    const info = getDB().prepare(
      'INSERT INTO usuarios (username, password_hash, email, rol_id) VALUES (?, ?, ?, ?)'
    ).run([username, password_hash, email, rol_id]);
    return { id: info.lastInsertRowid };
  },
  updateEstado(id, activo) {
    getDB().prepare('UPDATE usuarios SET activo = ? WHERE id = ?').run([activo, id]);
  },
  findAllRoles() {
    return getDB().prepare('SELECT * FROM roles').all();
  }
};

module.exports = UsuarioModel;
