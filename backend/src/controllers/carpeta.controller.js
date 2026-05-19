const CarpetaModel = require('../models/carpeta.model');
const AuditoriaModel = require('../models/historial.model');

const audit = (entidad_id, accion, usuario_id, detalles) => {
  AuditoriaModel.registrar({ entidad: 'carpetas', entidad_id, accion, usuario_id, detalles });
};

const CarpetaController = {
  async listar(req, res) {
    try {
      const { busqueda, estado_archivo, fiscalia_id, despacho_id, page, limit } = req.query;
      res.json(CarpetaModel.findAll({
        busqueda, estado_archivo, fiscalia_id, despacho_id,
        page: +page || 1, limit: +limit || 20
      }));
    } catch (err) {
      console.error('[CARPETA LISTAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al listar carpetas' });
    }
  },

  async obtener(req, res) {
    try {
      const carpeta = CarpetaModel.findById(req.params.id);
      if (!carpeta) return res.status(404).json({ error: 'Carpeta no encontrada' });
      res.json(carpeta);
    } catch (err) {
      console.error('[CARPETA OBTENER ERROR]', err.message);
      res.status(500).json({ error: 'Error al obtener carpeta' });
    }
  },

  async crear(req, res) {
    try {
      const { codigo_carpeta, imputado, agraviado, delito, fiscalia_id, despacho_id, estado_fiscal, responsable, folios, correo_electronico } = req.body;
      const usuario_id = req.usuario.id;

      if (!codigo_carpeta || !fiscalia_id || !despacho_id)
        return res.status(400).json({ error: 'Campos requeridos: codigo_carpeta, fiscalia_id, despacho_id' });

      const existe = CarpetaModel.findByCodigo(codigo_carpeta);
      if (existe) return res.status(409).json({ error: 'Ya existe una carpeta con ese código' });

      const nueva = CarpetaModel.create({
        codigo_carpeta, imputado, agraviado, delito,
        fiscalia_id, despacho_id, estado_fiscal, responsable,
        folios, correo_electronico, registrado_por: usuario_id
      });

      audit(nueva.id, 'INGRESO', usuario_id, `Ingreso al Archivo Central - Carpeta ${codigo_carpeta}`);
      res.status(201).json({ id: nueva.id, mensaje: 'Carpeta registrada exitosamente en Archivo Central' });
    } catch (err) {
      console.error('[CARPETA CREAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al crear carpeta' });
    }
  },

  async actualizar(req, res) {
    try {
      const usuario_id = req.usuario.id;
      CarpetaModel.update(req.params.id, req.body);
      audit(req.params.id, 'ACTUALIZAR', usuario_id, JSON.stringify(req.body));
      res.json({ mensaje: 'Carpeta actualizada' });
    } catch (err) {
      console.error('[CARPETA ACTUALIZAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al actualizar carpeta' });
    }
  },

  async cambiarEstado(req, res) {
    try {
      const { estado_archivo } = req.body;
      const estados = ['ARCHIVO CENTRAL', 'PRESTADO', 'DEVUELTO', 'DESARCHIVADO'];
      if (!estados.includes(estado_archivo))
        return res.status(400).json({ error: `Estado inválido. Use: ${estados.join(', ')}` });
      CarpetaModel.updateEstadoArchivo(req.params.id, estado_archivo);
      const usuario_id = req.usuario.id;
      audit(req.params.id, `ESTADO_${estado_archivo}`, usuario_id, `Cambio a ${estado_archivo}`);
      res.json({ mensaje: `Estado actualizado a ${estado_archivo}` });
    } catch (err) {
      console.error('[CARPETA ESTADO ERROR]', err.message);
      res.status(500).json({ error: 'Error al cambiar estado' });
    }
  },

  async desarchivar(req, res) {
    try {
      const carpeta = CarpetaModel.findById(req.params.id);
      if (!carpeta) return res.status(404).json({ error: 'Carpeta no encontrada' });

      if (carpeta.estado_archivo === 'DESARCHIVADO')
        return res.status(409).json({ error: 'La carpeta ya está desarchivada' });

      if (carpeta.estado_archivo === 'PRESTADO')
        return res.status(409).json({ error: 'No se puede desarchivar una carpeta prestada. Debe devolverse primero.' });

      CarpetaModel.updateEstadoArchivo(req.params.id, 'DESARCHIVADO');
      const usuario_id = req.usuario.id;
      audit(req.params.id, 'DESARCHIVAMIENTO', usuario_id,
        `Desarchivamiento de carpeta ${carpeta.codigo_carpeta} - Solicitado por usuario`);
      res.json({ mensaje: 'Carpeta desarchivada exitosamente. Ya no podrá ser devuelta al archivo.' });
    } catch (err) {
      console.error('[CARPETA DESARCHIVAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al desarchivar carpeta' });
    }
  },

  async historialCarpeta(req, res) {
    try {
      const historial = AuditoriaModel.findByCarpeta(req.params.id);
      res.json(historial);
    } catch (err) {
      console.error('[CARPETA HISTORIAL ERROR]', err.message);
      res.status(500).json({ error: 'Error al obtener historial de carpeta' });
    }
  },

  async estadisticas(req, res) {
    try {
      const stats = CarpetaModel.countByEstado();
      res.json(stats);
    } catch (err) {
      console.error('[CARPETA STATS ERROR]', err.message);
      res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
  }
};

module.exports = CarpetaController;
