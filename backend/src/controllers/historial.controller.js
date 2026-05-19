const AuditoriaModel = require('../models/historial.model');

const HistorialController = {
  listar(req, res) {
    try {
      const { entidad, usuario_id, accion, desde, hasta, page, limit } = req.query;
      res.json(AuditoriaModel.findAll({ entidad, usuario_id, accion, desde, hasta, page: +page || 1, limit: +limit || 50 }));
    } catch (err) {
      console.error('[HISTORIAL LISTAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al listar historial' });
    }
  },

  registrar(req, res) {
    try {
      const { entidad, entidad_id, accion, usuario_id, detalles } = req.body;
      if (!entidad || !entidad_id || !accion || !usuario_id)
        return res.status(400).json({ error: 'entidad, entidad_id, accion y usuario_id son requeridos' });
      const nuevo = AuditoriaModel.registrar({ entidad, entidad_id, accion, usuario_id, detalles });
      res.status(201).json(nuevo);
    } catch (err) {
      console.error('[HISTORIAL REGISTRO ERROR]', err.message);
      res.status(500).json({ error: 'Error al registrar en historial' });
    }
  }
};

module.exports = HistorialController;
