# Portfolio Backend API

API REST para mi portfolio personal desarrollada con Node.js, Express y SQLite.

## 🚀 Características

- Autenticación JWT
- CRUD de proyectos con imágenes (Cloudinary)
- Endpoint de contacto (Resend)
- Base de datos SQLite con Sequelize
- Validaciones y seguridad

## 📋 Endpoints

- `POST /api/auth/register` - Registro admin
- `POST /api/auth/login` - Login
- `GET /api/proyectos` - Obtener proyectos
- `POST /api/contacto` - Enviar mensaje

## 🛠️ Tecnologías

- Node.js + Express
- SQLite + Sequelize
- JWT + bcrypt
- Cloudinary + Multer
- Resend (emails)
