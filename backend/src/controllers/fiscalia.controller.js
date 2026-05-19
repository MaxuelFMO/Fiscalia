const FiscaliaModel = require('../models/fiscalia.model');

const FiscaliaController = {
  listar(req, res) {
    try {
      res.json(FiscaliaModel.findAll());
    } catch (err) {
      console.error('[FISCALIA LISTAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al listar fiscalías' });
    }
  },
  obtener(req, res) {
    try {
      const f = FiscaliaModel.findById(req.params.id);
      if (!f) return res.status(404).json({ error: 'Fiscalía no encontrada' });
      res.json(f);
    } catch (err) {
      console.error('[FISCALIA OBTENER ERROR]', err.message);
      res.status(500).json({ error: 'Error al obtener fiscalía' });
    }
  },
  crear(req, res) {
    try {
      const { nombre, descripcion } = req.body;
      if (!nombre) return res.status(400).json({ error: 'El nombre es requerido' });
      const nueva = FiscaliaModel.create({ nombre, descripcion });
      res.status(201).json(nueva);
    } catch (err) {
      console.error('[FISCALIA CREAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al crear fiscalía' });
    }
  },
  actualizar(req, res) {
    try {
      FiscaliaModel.update(req.params.id, req.body);
      res.json({ mensaje: 'Fiscalía actualizada' });
    } catch (err) {
      console.error('[FISCALIA ACTUALIZAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al actualizar fiscalía' });
    }
  }
};

module.exports = FiscaliaController;
