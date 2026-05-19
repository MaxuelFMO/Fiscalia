const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  }
});

const EmailService = {
  async enviarRecordatorioDevolucion({ email, username, codigoCarpeta, fechaDevolucion, diasRestantes }) {
    const asunto = `Recordatorio: Devolución de Carpeta Fiscal ${codigoCarpeta}`;
    const nivel = diasRestantes >= 10 ? 'URGENTE' : diasRestantes >= 5 ? 'IMPORTANTE' : 'INFORMATIVO';

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #0f172a; margin-top: 0;">⚠️ Recordatorio de Devolución - ${nivel}</h2>
        <p>Estimado/a <strong>${username}</strong>,</p>
        <p>Le recordamos que tiene una carpeta fiscal prestada con los siguientes detalles:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: bold;">Carpeta:</td>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${codigoCarpeta}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: bold;">Fecha límite:</td>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${fechaDevolucion}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; font-weight: bold;">Días restantes:</td>
            <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${diasRestantes} día(s)</td>
          </tr>
        </table>
        <p style="color: #6b7280; font-size: 14px;">Por favor, gestione la devolución a tiempo para evitar inconvenientes.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
        <p style="color: #9ca3af; font-size: 12px;">Sistema de Gestión de Carpetas Fiscales</p>
      </div>
    `;

    if (!process.env.SMTP_USER) {
      console.log(`[EMAIL SIMULADO] Para: ${email} | Asunto: ${asunto}`);
      return { success: true, simulated: true };
    }

    await transporter.sendMail({
      from: `"Carpetas Fiscales" <${process.env.SMTP_USER}>`,
      to: email,
      subject: asunto,
      html
    });

    console.log(`[EMAIL ENVIADO] Recordatorio a ${email} - ${diasRestantes} días restantes`);
    return { success: true };
  }
};

module.exports = EmailService;
