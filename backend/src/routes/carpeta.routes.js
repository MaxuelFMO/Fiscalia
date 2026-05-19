const router = require('express').Router();
const CarpetaController = require('../controllers/carpeta.controller');

router.get('/',                    CarpetaController.listar);
router.get('/estadisticas',        CarpetaController.estadisticas);
router.get('/:id',                 CarpetaController.obtener);
router.get('/:id/historial',       CarpetaController.historialCarpeta);
router.post('/',                   CarpetaController.crear);
router.put('/:id',                 CarpetaController.actualizar);
router.patch('/:id/estado',        CarpetaController.cambiarEstado);
router.patch('/:id/desarchivar',   CarpetaController.desarchivar);

module.exports = router;
