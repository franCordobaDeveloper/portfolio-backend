const { Router } = require('express');
const { check } = require('express-validator');
const { validarCampos } = require('../middlewares/validarCampos');
const { validarJWT } = require('../middlewares/validar-jwt');
const { validarAdmin } = require('../middlewares/validar-admin');
const { upload, handleUploadErrors } = require('../middlewares/upload');
const { 
    obtenerProyectos, 
    crearProyecto, 
    actualizarProyecto, 
    eliminarProyecto,
    reordenarProyectos
} = require('../controllers/proyectos.controller');

const router = Router();

// Ruta pública
router.get('/', obtenerProyectos);

// Rutas protegidas (solo admin)
router.post('/', [
    validarJWT,
    validarAdmin('No tienes permisos para crear proyectos'),
    upload.single('imagen'),
    handleUploadErrors,
    check('titulo', 'El título es obligatorio').not().isEmpty(),
    check('descripcion', 'La descripción es obligatoria').not().isEmpty(),
    validarCampos
], crearProyecto);

router.put('/:id', [
    validarJWT,
    validarAdmin('No tienes permisos para actualizar proyectos'),
    upload.single('imagen'),
    handleUploadErrors,
    validarCampos
], actualizarProyecto);

router.delete('/:id', [
    validarJWT,
    validarAdmin('No tienes permisos para eliminar proyectos')
], eliminarProyecto);

// Ruta para reordenar proyectos
router.patch('/reordenar', [
    validarJWT,
    validarAdmin('No tienes permisos para reordenar proyectos'),
    check('proyectos', 'El campo proyectos es requerido').isArray(),
    check('proyectos.*.id', 'Cada proyecto debe tener un id').not().isEmpty(),
    check('proyectos.*.orden', 'Cada proyecto debe tener un orden').isNumeric(),
    validarCampos
], reordenarProyectos);

module.exports = router;