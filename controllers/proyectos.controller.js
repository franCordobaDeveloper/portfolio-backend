const Proyecto = require('../models/Proyecto');
const { cloudinary } = require('../config/cloudinary');

const obtenerProyectos = async (req, res) => {
    try {
        const proyectos = await Proyecto.findAll({
            order: [
                ['orden', 'ASC'],
                ['destacado', 'DESC'],
                ['createdAt', 'DESC']
            ]
        });

        res.json({
            ok: true,
            proyectos,
            total: proyectos.length
        });

    } catch (error) {
        console.error('Error al obtener proyectos:', error);
        res.status(500).json({
            ok: false,
            msg: 'Error al obtener proyectos'
        });
    }
};

const crearProyecto = async (req, res) => {
    try {
        // NOTA: La validación de admin ya se hizo en el middleware
        // Solo llegamos aquí si el usuario es admin

        const { 
            titulo, 
            descripcion, 
            urlProyecto, 
            urlGitHub, 
            tecnologias,
            destacado,
            orden 
        } = req.body;

        // URL de la imagen desde Cloudinary (si se subió una)
        const imagenUrl = req.file ? req.file.path : null;

        // Si no se proporciona orden, calcular el siguiente disponible
        let ordenFinal = orden;
        if (orden === undefined || orden === null) {
            const ultimoProyecto = await Proyecto.findOne({
                order: [['orden', 'DESC']]
            });
            ordenFinal = ultimoProyecto ? ultimoProyecto.orden + 1 : 1;
        }

        // Parsear tecnologías si viene como string
        let tecnologiasArray = [];
        if (tecnologias) {
            tecnologiasArray = typeof tecnologias === 'string' 
                ? JSON.parse(tecnologias) 
                : tecnologias;
        }

        const proyecto = await Proyecto.create({
            titulo,
            descripcion,
            urlProyecto: urlProyecto || null,
            urlGitHub: urlGitHub || null,
            imagen: imagenUrl,
            tecnologias: tecnologiasArray,
            destacado: destacado === 'true' || destacado === true,
            orden: ordenFinal
        });

        res.status(201).json({
            ok: true,
            proyecto,
            msg: 'Proyecto creado exitosamente'
        });

    } catch (error) {
        console.error('Error al crear proyecto:', error);
        
        // Si hay error y se subió imagen, eliminarla de Cloudinary
        if (req.file && req.file.filename) {
            try {
                await cloudinary.uploader.destroy(req.file.filename);
            } catch (deleteError) {
                console.error('Error eliminando imagen de Cloudinary:', deleteError);
            }
        }

        if (error.name === 'SequelizeValidationError') {
            const errors = error.errors.map(err => err.message);
            return res.status(400).json({
                ok: false,
                msg: 'Error de validación',
                errors
            });
        }

        if (error.name === 'SyntaxError' && error.message.includes('JSON')) {
            return res.status(400).json({
                ok: false,
                msg: 'Formato inválido en el campo tecnologías'
            });
        }

        res.status(500).json({
            ok: false,
            msg: 'Error interno del servidor'
        });
    }
};

const actualizarProyecto = async (req, res) => {
    try {
        // NOTA: La validación de admin ya se hizo en el middleware

        const { id } = req.params;
        const datos = req.body;

        const proyecto = await Proyecto.findByPk(id);
        if (!proyecto) {
            return res.status(404).json({
                ok: false,
                msg: 'Proyecto no encontrado'
            });
        }

        // Si se subió nueva imagen, eliminar la anterior de Cloudinary
        if (req.file && proyecto.imagen) {
            try {
                // Extraer public_id de la URL anterior
                const urlParts = proyecto.imagen.split('/');
                const publicIdWithExtension = urlParts[urlParts.length - 1];
                const publicId = publicIdWithExtension.split('.')[0];
                await cloudinary.uploader.destroy(`portfolio/${publicId}`);
            } catch (deleteError) {
                console.error('Error eliminando imagen anterior:', deleteError);
            }
        }

        // Actualizar con nueva imagen si existe
        if (req.file) {
            datos.imagen = req.file.path;
        }

        // Parsear tecnologías si viene en los datos
        if (datos.tecnologias && typeof datos.tecnologias === 'string') {
            datos.tecnologias = JSON.parse(datos.tecnologias);
        }

        // Convertir string a boolean para destacado
        if (datos.destacado && typeof datos.destacado === 'string') {
            datos.destacado = datos.destacado === 'true';
        }

        await proyecto.update(datos);

        res.json({
            ok: true,
            proyecto,
            msg: 'Proyecto actualizado exitosamente'
        });

    } catch (error) {
        console.error('Error al actualizar proyecto:', error);
        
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
            msg: 'Error al actualizar proyecto'
        });
    }
};

const eliminarProyecto = async (req, res) => {
    try {
        // NOTA: La validación de admin ya se hizo en el middleware

        const { id } = req.params;

        const proyecto = await Proyecto.findByPk(id);
        if (!proyecto) {
            return res.status(404).json({
                ok: false,
                msg: 'Proyecto no encontrado'
            });
        }

        // Eliminar imagen de Cloudinary si existe
        if (proyecto.imagen) {
            try {
                const urlParts = proyecto.imagen.split('/');
                const publicIdWithExtension = urlParts[urlParts.length - 1];
                const publicId = publicIdWithExtension.split('.')[0];
                await cloudinary.uploader.destroy(`portfolio/${publicId}`);
            } catch (deleteError) {
                console.error('Error eliminando imagen de Cloudinary:', deleteError);
            }
        }

        await proyecto.destroy();

        res.json({
            ok: true,
            msg: 'Proyecto eliminado exitosamente'
        });

    } catch (error) {
        console.error('Error al eliminar proyecto:', error);
        res.status(500).json({
            ok: false,
            msg: 'Error al eliminar proyecto'
        });
    }
};

const reordenarProyectos = async (req, res) => {
    try {
        // NOTA: La validación de admin ya se hizo en el middleware

        const { proyectos } = req.body;

        // Validar que sea un array
        if (!Array.isArray(proyectos)) {
            return res.status(400).json({
                ok: false,
                msg: 'El campo "proyectos" debe ser un array'
            });
        }

        // Validar que cada elemento tenga id y orden
        for (const proyecto of proyectos) {
            if (!proyecto.id || proyecto.orden === undefined) {
                return res.status(400).json({
                    ok: false,
                    msg: 'Cada proyecto debe tener "id" y "orden"'
                });
            }
        }

        // Actualizar cada proyecto con su nuevo orden
        const updates = proyectos.map(proyecto => 
            Proyecto.update(
                { orden: proyecto.orden }, 
                { where: { id: proyecto.id } }
            )
        );

        await Promise.all(updates);

        res.json({
            ok: true,
            msg: 'Proyectos reordenados exitosamente'
        });

    } catch (error) {
        console.error('Error al reordenar proyectos:', error);
        res.status(500).json({
            ok: false,
            msg: 'Error al reordenar proyectos'
        });
    }
};

module.exports = {
    obtenerProyectos,
    crearProyecto,
    actualizarProyecto,
    eliminarProyecto,
    reordenarProyectos
};