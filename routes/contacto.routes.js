const { Router } = require('express');
const { check } = require('express-validator');
const { validarCampos } = require('../middlewares/validarCampos');
const { enviarMensajeContacto } = require('../controllers/contacto.controller');

const router = Router();

// Ruta pública para enviar mensajes de contacto
router.post('/', [
    check('nombre', 'El nombre es obligatorio').not().isEmpty(),
    check('email', 'El email es obligatorio').isEmail(),
    check('asunto', 'El asunto es obligatorio').not().isEmpty(),
    check('mensaje', 'El mensaje debe tener al menos 10 caracteres').isLength({ min: 10 }),
    validarCampos
], enviarMensajeContacto);

module.exports = router;