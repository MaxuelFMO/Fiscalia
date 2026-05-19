const router = require('express').Router();
const DespachoController = require('../controllers/despacho.controller');

router.get('/',     DespachoController.listar);
router.get('/:id',  DespachoController.obtener);
router.post('/',    DespachoController.crear);
router.put('/:id',  DespachoController.actualizar);

module.exports = router;
