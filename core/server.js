const express = require('express');
const { connectDB } = require('../datebase/config')
require('dotenv').config();
const cors = require('cors');

class Server {
    
    constructor() {
        this.app = express();
        this.port = process.env.PORT || '4003';

        // Conexion a la db
        this.connectDatabase();

        // Middlewares
        this.configureMiddlewares();

        // Rutas de la aplicacion
        this.routes();
    }

    async connectDatabase() {
        try {
            await connectDB();
            console.log('✅ Base de datos SQLite conectada exitosamente');
        } catch (error) {
            console.error('❌ Error conectando a la base de datos:', error);
            process.exit(1); 
        }
    }

    configureMiddlewares() {
        this.app.use(cors());

        this.app.use(express.json());

        // Directorio publico
        this.app.use(express.static('public'));

    }

    routes() {
        // rutas de autenticacion
        this.app.use('/api/auth', require('../routes/auth.routes'));

        // rutas de proyecto
        this.app.use('/api/proyectos', require('../routes/proyecto.routes'));
    
        // rutas de contacto
        this.app.use('/api/contacto', require('../routes/contacto.routes'));
    }

    Start() {
        return new Promise((resolve, reject) => {
            this.app.listen(this.port, () => {
                console.log(`Servidor corriendo en el puerto ${this.port}`);
                resolve();
            }).on('error', reject)
        });
    }
}

module.exports = Server;