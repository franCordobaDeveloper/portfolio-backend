const Server = require('./core/server');

try {
    const server = new Server();
    server.Start();
    console.log('✅ Aplicación iniciada');
} catch (error) {
    console.error('❌ Error:', error);
}