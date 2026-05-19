const DespachoModel = require('../models/despacho.model');

const DespachoController = {
  listar(req, res) {
    try {
      const { fiscalia_id } = req.query;
      const data = fiscalia_id ? DespachoModel.findByFiscalia(fiscalia_id) : DespachoModel.findAll();
      res.json(data);
    } catch (err) {
      console.error('[DESPACHO LISTAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al listar despachos' });
    }
  },
  obtener(req, res) {
    try {
      const d = DespachoModel.findById(req.params.id);
      if (!d) return res.status(404).json({ error: 'Despacho no encontrado' });
      res.json(d);
    } catch (err) {
      console.error('[DESPACHO OBTENER ERROR]', err.message);
      res.status(500).json({ error: 'Error al obtener despacho' });
    }
  },
  crear(req, res) {
    try {
      const { nombre, fiscalia_id } = req.body;
      if (!nombre || !fiscalia_id) return res.status(400).json({ error: 'nombre y fiscalia_id son requeridos' });
      const nuevo = DespachoModel.create({ nombre, fiscalia_id });
      res.status(201).json(nuevo);
    } catch (err) {
      console.error('[DESPACHO CREAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al crear despacho' });
    }
  },
  actualizar(req, res) {
    try {
      DespachoModel.update(req.params.id, req.body);
      res.json({ mensaje: 'Despacho actualizado' });
    } catch (err) {
      console.error('[DESPACHO ACTUALIZAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al actualizar despacho' });
    }
  }
};

module.exports = DespachoController;
