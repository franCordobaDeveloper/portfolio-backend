const { DataTypes } = require('sequelize');
const { sequelize } = require('../datebase/config');

const Proyecto = sequelize.define('Proyecto', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    titulo: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
            notNull: { msg: "El título es requerido" },
            notEmpty: { msg: "El título no puede estar vacío" }
        }
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notNull: { msg: "La descripción es requerida" },
            notEmpty: { msg: "La descripción no puede estar vacía" }
        }
    },
    urlProyecto: {
        type: DataTypes.STRING(500),
        validate: {
            isUrl: { msg: "La URL debe ser válida" }
        }
    },
    urlGitHub: {
        type: DataTypes.STRING(500),
        validate: {
            isUrl: { msg: "La URL de GitHub debe ser válida" }
        }
    },
    imagen: {
        type: DataTypes.STRING(500)
    },
    tecnologias: {
        type: DataTypes.JSON,
        defaultValue: []
    },
    destacado: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    orden: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        validate: {
            min: {
                args: [0],
                msg: "El orden no puede ser negativo"
            }
        }
    }
}, {
    tableName: 'proyectos',
    timestamps: true
});

module.exports = Proyecto;