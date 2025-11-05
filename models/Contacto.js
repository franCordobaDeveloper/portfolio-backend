const { DataTypes } = require('sequelize');
const { sequelize } = require('../datebase/config');

const Contacto = sequelize.define('Contacto', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    nombre: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
            notNull: { msg: "El nombre es requerido" },
            notEmpty: { msg: "El nombre no puede estar vacío" }
        }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notNull: { msg: "El email es requerido" },
            isEmail: { msg: "El email debe ser válido" }
        }
    },
    asunto: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
            notNull: { msg: "El asunto es requerido" },
            notEmpty: { msg: "El asunto no puede estar vacío" }
        }
    },
    mensaje: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notNull: { msg: "El mensaje es requerido" },
            notEmpty: { msg: "El mensaje no puede estar vacío" },
            len: {
                args: [10, 2000],
                msg: "El mensaje debe tener entre 10 y 2000 caracteres"
            }
        }
    },
    leido: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    tableName: 'contactos',
    timestamps: true
});

module.exports = Contacto;