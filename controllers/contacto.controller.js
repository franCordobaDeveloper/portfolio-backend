const Contacto = require('../models/Contacto');
const { enviarEmail } = require('../config/resend');

const enviarMensajeContacto = async (req, res) => {
    try {
        const { nombre, email, asunto, mensaje } = req.body;

        // 1. Guardar en base de datos
        const contacto = await Contacto.create({
            nombre,
            email,
            asunto,
            mensaje
        });

        console.log('📧 Mensaje guardado en BD:', contacto.id);

        // 2. Enviar email via Resend
        const emailEnviado = await enviarEmail({
            from: 'Portfolio Contacto <onboarding@resend.dev>', // Email temporal de Resend
            to: process.env.TU_EMAIL, // Tu email personal
            reply_to: email, // Para que puedas responder
            subject: `📧 Portfolio: ${asunto}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;">
                        Nuevo mensaje de contacto - Portfolio
                    </h2>
                    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #007bff;">
                        <p style="margin: 10px 0;"><strong>👤 Nombre:</strong> ${nombre}</p>
                        <p style="margin: 10px 0;"><strong>📧 Email:</strong> ${email}</p>
                        <p style="margin: 10px 0;"><strong>📝 Asunto:</strong> ${asunto}</p>
                        <p style="margin: 10px 0;"><strong>💬 Mensaje:</strong></p>
                        <div style="background: white; padding: 15px; border-radius: 5px; margin-top: 10px; border: 1px solid #dee2e6;">
                            ${mensaje.replace(/\n/g, '<br>')}
                        </div>
                    </div>
                    <div style="margin-top: 20px; padding: 15px; background: #e9ecef; border-radius: 5px;">
                        <p style="margin: 0; color: #495057; font-size: 14px;">
                            <strong>💡 Acción rápida:</strong> 
                            <a href="mailto:${email}?subject=Re: ${asunto}" style="color: #007bff; text-decoration: none;">
                                Responder a ${nombre}
                            </a>
                        </p>
                    </div>
                    <p style="color: #6c757d; font-size: 12px; margin-top: 20px; text-align: center;">
                        Mensaje enviado desde tu portfolio • ${new Date().toLocaleString('es-ES')}
                    </p>
                </div>
            `
        });

        let msg = 'Mensaje enviado exitosamente. Te contactaré pronto.';
        
        if (!emailEnviado) {
            console.log('⚠️ Mensaje guardado pero email no enviado');
            msg = 'Mensaje recibido. Hubo un problema con el email, pero te contactaré pronto.';
        }

        res.json({
            ok: true,
            msg: msg,
            contactoId: contacto.id,
            emailEnviado: emailEnviado
        });

    } catch (error) {
        console.error('Error en contacto:', error);
        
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
            msg: 'Error al procesar el mensaje. Por favor, intenta nuevamente.'
        });
    }
};

const obtenerMensajes = async (req, res) => {
    try {
        const mensajes = await Contacto.findAll({
            order: [['createdAt', 'DESC']]
        });

        res.json({
            ok: true,
            mensajes,
            total: mensajes.length
        });

    } catch (error) {
        console.error('Error obteniendo mensajes:', error);
        res.status(500).json({
            ok: false,
            msg: 'Error al obtener los mensajes'
        });
    }
};

module.exports = {
    enviarMensajeContacto,
    obtenerMensajes
};