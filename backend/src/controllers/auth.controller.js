const jwt = require('jsonwebtoken');
const UsuarioModel = require('../models/usuario.model');

const AuthController = {
  async login(req, res) {
    try {
      const { username, password } = req.body;
      if (!username || !password)
        return res.status(400).json({ error: 'Usuario y contraseña requeridos' });

      const usuario = UsuarioModel.findByUsername(username);
      if (!usuario || !usuario.activo)
        return res.status(401).json({ error: 'Credenciales inválidas o usuario inactivo' });

      if (password !== usuario.password_hash)
        return res.status(401).json({ error: 'Credenciales inválidas' });

      const token = jwt.sign(
        { id: usuario.id, username: usuario.username, rol: usuario.rol_id },
        process.env.JWT_SECRET || 'fallback_secret_key_2026',
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
      );

      res.json({
        token,
        usuario: { id: usuario.id, username: usuario.username, email: usuario.email }
      });
    } catch (err) {
      console.error('[AUTH LOGIN ERROR]', err.message);
      res.status(500).json({ error: 'Error interno al iniciar sesión' });
    }
  },

  async registrar(req, res) {
    try {
      const { username, password, email, rol_id } = req.body;
      if (!username || !password || !email || !rol_id)
        return res.status(400).json({ error: 'Todos los campos son requeridos' });

      const existe = UsuarioModel.findByUsername(username);
      if (existe) return res.status(409).json({ error: 'El usuario ya existe' });

      const nuevo = UsuarioModel.create({ username, password_hash: password, email, rol_id });
      res.status(201).json({ id: nuevo.id, mensaje: 'Usuario creado exitosamente' });
    } catch (err) {
      console.error('[AUTH REGISTRO ERROR]', err.message);
      res.status(500).json({ error: 'Error interno al registrar usuario' });
    }
  }
};

module.exports = AuthController;
