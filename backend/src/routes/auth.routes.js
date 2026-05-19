const router = require('express').Router();
const AuthController = require('../controllers/auth.controller');

router.post('/login',     AuthController.login);
router.post('/registrar', AuthController.registrar);

module.exports = router;
