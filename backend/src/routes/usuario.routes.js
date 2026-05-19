const router = require('express').Router();
const UsuarioController = require('../controllers/usuario.controller');

router.get('/',              UsuarioController.listar);
router.get('/roles',         UsuarioController.listarRoles);
router.get('/:id',           UsuarioController.obtener);
router.patch('/:id/estado',  UsuarioController.toggleEstado);

module.exports = router;
