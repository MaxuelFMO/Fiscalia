const router = require('express').Router();
const PrestamoController = require('../controllers/prestamo.controller');

router.get('/',                   PrestamoController.listar);
router.get('/:id',                PrestamoController.obtener);
router.post('/',                  PrestamoController.crear);
router.patch('/:id/devolver',     PrestamoController.devolver);

module.exports = router;
