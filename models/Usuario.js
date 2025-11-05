const { DataTypes } = require('sequelize');
const { sequelize } = require('../datebase/config');
const bcrypt = require('bcryptjs');

const Usuario = sequelize.define('Usuario', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    fullName: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
            notNull: {
                msg: "El nombre completo es requerido"
            },
            notEmpty: {
                msg: "El nombre completo no puede estar vacío"
            },
            len: {
                args: [3, 100],
                msg: "El nombre debe tener entre 3 y 100 caracteres"
            }
        }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
            name: 'usuarios_email_unique',
            msg: 'El email ya está registrado'
        },
        validate: {
            notNull: {
                msg: "El email es obligatorio"
            },
            isEmail: {
                msg: "Por favor ingresa un email válido"
            },
            notEmpty: {
                msg: "El email no puede estar vacío"
            }
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notNull: {
                msg: "La contraseña es obligatoria"
            },
            notEmpty: {
                msg: "La contraseña no puede estar vacía"
            },
            len: {
                args: [6, 255],
                msg: "La contraseña debe tener al menos 6 caracteres"
            }
            // Removí la validación de complejidad para hacerlo más simple
        }
    },
    role: {
        type: DataTypes.STRING,
        defaultValue: 'admin',
        allowNull: false
    }
}, {
    tableName: 'usuarios',
    timestamps: true,
    hooks: {
        beforeValidate: (usuario) => {
            if (usuario.email) {
                usuario.email = usuario.email.toLowerCase().trim();
            }
            if (usuario.fullName) {
                usuario.fullName = usuario.fullName.trim();
            }
        },
        beforeCreate: async (usuario) => {
            if (usuario.password) {
                const salt = await bcrypt.genSalt(10);
                usuario.password = await bcrypt.hash(usuario.password, salt);
            }
            // Forzar rol admin
            usuario.role = 'admin';
        },
        beforeUpdate: async (usuario) => {
            if (usuario.changed('password')) {
                const salt = await bcrypt.genSalt(10);
                usuario.password = await bcrypt.hash(usuario.password, salt);
            }
        }
    }
});

// Método para comparar contraseñas
Usuario.prototype.validarPassword = function(password) {
    return bcrypt.compare(password, this.password);
};

// Método para excluir password en las respuestas
Usuario.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());
    delete values.password;
    return values;
};

module.exports = Usuario;