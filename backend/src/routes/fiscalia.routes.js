const router = require('express').Router();
const FiscaliaController = require('../controllers/fiscalia.controller');

router.get('/',     FiscaliaController.listar);
router.get('/:id',  FiscaliaController.obtener);
router.post('/',    FiscaliaController.crear);
router.put('/:id',  FiscaliaController.actualizar);

module.exports = router;
