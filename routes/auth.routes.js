const { Router } = require('express');
const { check } = require('express-validator');
const { validarCampos } = require('../middlewares/validarCampos');
const { validarJWT } = require('../middlewares/validar-jwt');
const { crearUsuario, loginUsuario, revalidarToken } = require('../controllers/auth.controller');


const router = Router();


router.post(
    '/register', 
    [
        // middlewares
        check("fullName", "El nombre es obligatorio").not().isEmpty(),
        check("email", "El email es obligatorio").isEmail().not().isEmpty(),
        check("password", "El password es obligatorio").not().isEmpty(),
        check("password", "El password debe tener al menos 6 caracteres.").isLength({ min: 6}),
        validarCampos
    ], 
    crearUsuario
)

router.post(
    '/login', 
    [
        // middlewares
        check("email", "El email es obligatorio").isEmail(),
        check("password", "La contraseña debe de ser de 6 caracteres.").isLength({ min: 6}),
        check("password", "La contraseña es obligatoria.").not().isEmpty(),
        validarCampos
    ],
    loginUsuario
)

router.get('/renew', validarJWT , revalidarToken);

module.exports = router;