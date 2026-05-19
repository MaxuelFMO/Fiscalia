const UsuarioModel = require('../models/usuario.model');

const UsuarioController = {
  listar(req, res) {
    try {
      const usuarios = UsuarioModel.findAll();
      res.json(usuarios);
    } catch (err) {
      console.error('[USUARIO LISTAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al listar usuarios' });
    }
  },

  obtener(req, res) {
    try {
      const usuario = UsuarioModel.findById(req.params.id);
      if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
      res.json(usuario);
    } catch (err) {
      console.error('[USUARIO OBTENER ERROR]', err.message);
      res.status(500).json({ error: 'Error al obtener usuario' });
    }
  },

  toggleEstado(req, res) {
    try {
      const { activo } = req.body;
      UsuarioModel.updateEstado(req.params.id, activo ? 1 : 0);
      res.json({ mensaje: 'Estado actualizado' });
    } catch (err) {
      console.error('[USUARIO ESTADO ERROR]', err.message);
      res.status(500).json({ error: 'Error al actualizar estado' });
    }
  },

  listarRoles(req, res) {
    try {
      const roles = UsuarioModel.findAllRoles();
      res.json(roles);
    } catch (err) {
      console.error('[USUARIO ROLES ERROR]', err.message);
      res.status(500).json({ error: 'Error al listar roles' });
    }
  }
};

module.exports = UsuarioController;
