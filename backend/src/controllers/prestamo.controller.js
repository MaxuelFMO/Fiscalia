const PrestamoModel = require('../models/prestamo.model');
const CarpetaModel = require('../models/carpeta.model');
const { getDB } = require('../db');
const AuditoriaModel = require('../models/historial.model');

const audit = (entidad, entidad_id, accion, usuario_id, detalles) => {
  AuditoriaModel.registrar({ entidad, entidad_id, accion, usuario_id, detalles });
};

const PrestamoController = {
  async listar(req, res) {
    try {
      const { estado, carpeta_id, page, limit } = req.query;
      res.json(PrestamoModel.findAll({ estado, carpeta_id, page: +page || 1, limit: +limit || 20 }));
    } catch (err) {
      console.error('[PRESTAMO LISTAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al listar préstamos' });
    }
  },

  async obtener(req, res) {
    try {
      const p = PrestamoModel.findById(req.params.id);
      if (!p) return res.status(404).json({ error: 'Préstamo no encontrado' });
      res.json(p);
    } catch (err) {
      console.error('[PRESTAMO OBTENER ERROR]', err.message);
      res.status(500).json({ error: 'Error al obtener préstamo' });
    }
  },

  async crear(req, res) {
    try {
      const { carpeta_id, fiscalia_solicitante, solicitante, motivo_prestamo, fecha_devolucion_esperada, observaciones } = req.body;
      const registrado_por = req.usuario.id;

      if (!carpeta_id || !solicitante || !fecha_devolucion_esperada)
        return res.status(400).json({ error: 'carpeta_id, solicitante y fecha_devolucion_esperada son requeridos' });

      // Verificar que la carpeta existe y está en ARCHIVO CENTRAL
      const carpeta = CarpetaModel.findById(carpeta_id);
      if (!carpeta) return res.status(404).json({ error: 'Carpeta no encontrada' });

      if (carpeta.estado_archivo !== 'ARCHIVO CENTRAL')
        return res.status(409).json({ error: `La carpeta no está disponible para préstamo. Estado actual: ${carpeta.estado_archivo}` });

      const nuevo = PrestamoModel.create({
        carpeta_id, fiscalia_solicitante, solicitante, motivo_prestamo,
        registrado_por, fecha_devolucion_esperada, observaciones
      });

      // Cambiar estado de la carpeta a PRESTADO
      CarpetaModel.updateEstadoArchivo(carpeta_id, 'PRESTADO');

      // Auditoría en prestamos y carpetas
      audit('prestamos', nuevo.id, 'CREAR_PRESTAMO', registrado_por,
        `Préstamo de carpeta ${carpeta.codigo_carpeta} a ${solicitante} - Motivo: ${motivo_prestamo || 'N/A'}`);
      audit('carpetas', carpeta_id, 'PRESTAMO', registrado_por,
        `Préstamo a ${solicitante} - Motivo: ${motivo_prestamo || 'N/A'}`);

      res.status(201).json({ id: nuevo.id, mensaje: 'Préstamo registrado exitosamente' });
    } catch (err) {
      console.error('[PRESTAMO CREAR ERROR]', err.message);
      res.status(500).json({ error: 'Error al registrar préstamo' });
    }
  },

  async devolver(req, res) {
    try {
      const { observaciones } = req.body;
      const usuario_id = req.usuario.id;
      const prestamo = PrestamoModel.findById(req.params.id);

      if (!prestamo) return res.status(404).json({ error: 'Préstamo no encontrado' });
      if (prestamo.estado === 'DEVUELTO') return res.status(409).json({ error: 'El préstamo ya fue devuelto' });

      // Verificar que la carpeta no esté desarchivada
      if (prestamo.estado_archivo === 'DESARCHIVADO')
        return res.status(409).json({ error: 'La carpeta ha sido desarchivada y no puede ser devuelta al archivo' });

      // Registrar devolución
      PrestamoModel.devolver(req.params.id, observaciones);

      // Cambiar estado de carpeta a ARCHIVO CENTRAL (devuelta)
      CarpetaModel.updateEstadoArchivo(prestamo.carpeta_id, 'ARCHIVO CENTRAL');

      // Auditoría
      audit('prestamos', prestamo.id, 'DEVOLUCION', usuario_id,
        observaciones || 'Devolución registrada - Verificación completada');
      audit('carpetas', prestamo.carpeta_id, 'DEVOLUCION', usuario_id,
        `Devolución verificada - Carpeta ${prestamo.codigo_carpeta} devuelta al Archivo Central`);

      res.json({ mensaje: 'Devolución registrada exitosamente. Carpeta devuelta al Archivo Central.' });
    } catch (err) {
      console.error('[PRESTAMO DEVOLVER ERROR]', err.message);
      res.status(500).json({ error: 'Error al registrar devolución' });
    }
  }
};

module.exports = PrestamoController;
