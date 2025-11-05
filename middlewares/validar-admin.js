const Usuario = require('../models/Usuario');

const validarAdmin = (mensajePersonalizado = 'No tienes permisos de administrador') => {
    return async (req, res, next) => {
        try {
            const usuario = await Usuario.findByPk(req.id);
            
            if (!usuario || usuario.role !== 'admin') {
                return res.status(403).json({
                    ok: false,
                    msg: mensajePersonalizado
                });
            }

            req.usuario = usuario;
            next();

        } catch (error) {
            console.error('Error validando admin:', error);
            return res.status(500).json({
                ok: false,
                msg: 'Error interno del servidor al validar permisos'
            });
        }
    };
};

module.exports = {
    validarAdmin
};