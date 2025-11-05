const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

const enviarEmail = async (datosEmail) => {
    try {
        const { data, error } = await resend.emails.send(datosEmail);

        if (error) {
            console.error('❌ Error Resend:', error);
            return false;
        }

        console.log('✅ Email enviado correctamente via Resend');
        console.log('   Email ID:', data?.id);
        return true;
    } catch (error) {
        console.error('❌ Error enviando email:', error);
        return false;
    }
};

module.exports = { enviarEmail };