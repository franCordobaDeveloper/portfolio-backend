const jwt = require('jsonwebtoken');

const generarJWT = (id, fullName) => {
    return new Promise((resolve, reject) => {
        
        // Validaciones de entrada
        if (!id || !fullName) {
            return reject(new Error("ID y fullName son requeridos"));
        }

        if (!process.env.SECRET_JWT_SEED) {
            return reject(new Error("SECRET_JWT_SEED no está configurada"));
        }

        const payload = { 
            id,           // Cambié uid por id
            fullName,
        };

        const options = {
            expiresIn: process.env.JWT_EXPIRES_IN || '2h',
        };

        jwt.sign(
            payload, 
            process.env.SECRET_JWT_SEED,
            options,
            (err, token) => {
                if (err) {
                    console.error('Error al generar JWT:', err.message);
                    return reject(new Error("Error al generar el token"));
                }
                
                resolve(token);
            }
        );
    });
};

module.exports = {
    generarJWT,
};