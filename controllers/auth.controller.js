const { request, response } = require("express");
const Usuario = require('../models/Usuario');
const { generarJWT } = require('../helpers/jwt');



const crearUsuario = async (req = request, res = response ) => {
   
    try {
        const { fullName, email, password } = req.body;

        // Voy hay verificar que solo exista un usuario - (yo)
        const unicoUsuarioAdmin = await Usuario.findOne();
        if(unicoUsuarioAdmin) {
            return res.status(400).json({
                ok: false,
                msg: "Ya existe un usuario admin. No se pueden crear más usuarios."
            });
        }

        const usuarioAdmin = await Usuario.create({
            fullName,
            email,
            password,
            role: 'admin'
        });

        // Generar JWT
        const token = await generarJWT(usuarioAdmin.id, usuarioAdmin.fullName);

        // Si todo sale bien
        res.status(201).json({
            ok: true,
            usuario: {
                id: usuarioAdmin.id,
                fullName: usuarioAdmin.fullName,
                email: usuarioAdmin.email,
                role: usuarioAdmin.role
            },
            token,
            msg: "Unico usuario admin creado correctamente."
        })

    } catch (error) {
        console.log("Error al crear usuario",error)

          if (error.name === 'SequelizeValidationError') {
            const errors = error.errors.map(err => err.message);
            return res.status(400).json({
                ok: false,
                msg: 'Error de validación',
                errors
            });
        }

        res.status(500).json({
            ok: false,
            msg: 'Error interno del servidor'
        });
    }
}

const loginUsuario = async (req = request, res = response) => {
    try {

        const { email, password } = req.body;

        const usuario = await Usuario.findOne({
            where: { email: email.toLowerCase() }
        })

        if (!usuario) {
            return res.status(400).json({
                ok: false,
                msg: 'Credenciales incorrectas'
            });
        }

        // Validar password
        const passwordValido = await usuario.validarPassword(password);
        if (!passwordValido) {
            return res.status(400).json({
                ok: false,
                msg: 'Credenciales incorrectas'
            });
        }

        // Generar JWT
        const token = await generarJWT(usuario.id, usuario.fullName);

        res.json({
            ok: true,
            usuario: {
                id: usuario.id,
                fullName: usuario.fullName,
                email: usuario.email,
                role: usuario.role
            },
            token
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({
            ok: false,
            msg: 'Error interno del servidor'
        });
    }
}

const revalidarToken = async (req= request, res = response) => {
    const { uid, fullName } = req;

    try {
        // Verificar que el usuario aún existe
        const usuario = await Usuario.findByPk(uid);
        if (!usuario) {
            return res.status(401).json({
                ok: false,
                msg: 'Usuario no existe'
            });
        }

        // Generar nuevo JWT
        const token = await generarJWT(uid, fullName);

        res.json({
            ok: true,
            usuario: {
                id: usuario.id,
                fullName: usuario.fullName,
                email: usuario.email,
                role: usuario.role
            },
            token
        });

    } catch (error) {
        console.error('Error al revalidar token:', error);
        res.status(500).json({
            ok: false,
            msg: 'Error interno del servidor'
        });
    }
}


module.exports = {
    crearUsuario,
    loginUsuario,
    revalidarToken
}