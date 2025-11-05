const multer = require('multer');
const { storage } = require('../config/cloudinary');

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // Límite de 5MB
  },
  fileFilter: (req, file, cb) => {
    // Validar que sea una imagen
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos de imagen (JPEG, PNG, WebP)'), false);
    }
  }
});

// Middleware para manejar errores de Multer
const handleUploadErrors = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        ok: false,
        msg: 'La imagen es demasiado grande. Máximo 5MB permitido.'
      });
    }
  } else if (error) {
    return res.status(400).json({
      ok: false,
      msg: error.message
    });
  }
  next();
};

module.exports = { upload, handleUploadErrors };