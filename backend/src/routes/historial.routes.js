const router = require('express').Router();
const HistorialController = require('../controllers/historial.controller');

router.get('/',  HistorialController.listar);
router.post('/', HistorialController.registrar);

module.exports = router;
