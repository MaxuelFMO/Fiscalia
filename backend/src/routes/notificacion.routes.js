const router = require('express').Router();
const { getDB } = require('../db');

router.get('/', (req, res) => {
  try {
    const uid = req.query.usuario_id || req.usuario.id;
    const notifs = getDB().prepare(
      'SELECT * FROM notificaciones WHERE usuario_id = ? ORDER BY fecha_envio DESC LIMIT 50'
    ).all([uid]);
    res.json(notifs);
  } catch (err) {
    console.error('[NOTIFICACION LISTAR ERROR]', err.message);
    res.status(500).json({ error: 'Error al listar notificaciones' });
  }
});

router.patch('/:id/leer', (req, res) => {
  try {
    getDB().prepare("UPDATE notificaciones SET estado = 'LEIDO' WHERE id = ?").run([req.params.id]);
    res.json({ mensaje: 'Notificación marcada como leída' });
  } catch (err) {
    console.error('[NOTIFICACION LEER ERROR]', err.message);
    res.status(500).json({ error: 'Error al actualizar notificación' });
  }
});

router.post('/', (req, res) => {
  try {
    const { usuario_id, tipo, mensaje } = req.body;
    const info = getDB().prepare(
      'INSERT INTO notificaciones (usuario_id, tipo, mensaje) VALUES (?, ?, ?)'
    ).run([usuario_id, tipo, mensaje]);
    res.status(201).json({ id: info.lastInsertRowid });
  } catch (err) {
    console.error('[NOTIFICACION CREAR ERROR]', err.message);
    res.status(500).json({ error: 'Error al crear notificación' });
  }
});

module.exports = router;
