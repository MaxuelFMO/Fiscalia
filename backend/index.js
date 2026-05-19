require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');
const { getDB } = require('./src/db');
const { verificarToken } = require('./src/middlewares/auth.middleware');

const authRoutes = require('./src/routes/auth.routes');
const usuarioRoutes = require('./src/routes/usuario.routes');
const carpetaRoutes = require('./src/routes/carpeta.routes');
const fiscaliaRoutes = require('./src/routes/fiscalia.routes');
const despachoRoutes = require('./src/routes/despacho.routes');
const prestamoRoutes = require('./src/routes/prestamo.routes');
const historialRoutes = require('./src/routes/historial.routes');
const notificacionRoutes = require('./src/routes/notificacion.routes');
const reporteRoutes = require('./src/routes/reporte.routes');

const PrestamoModel = require('./src/models/prestamo.model');
const EmailService = require('./src/services/email.service');

// ── Inicializar DB al arranque (auto-crea si no existe) ──
getDB();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(morgan('combined'));
app.use(express.json());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 1000 });
app.use(limiter);

app.use('/api/auth', authRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', server: 'Carpetas Fiscales - Archivo Central', timestamp: new Date().toISOString() });
});

app.use(verificarToken);

app.use('/api/usuarios', usuarioRoutes);
app.use('/api/carpetas', carpetaRoutes);
app.use('/api/fiscalias', fiscaliaRoutes);
app.use('/api/despachos', despachoRoutes);
app.use('/api/prestamos', prestamoRoutes);
app.use('/api/historial', historialRoutes);
app.use('/api/notificaciones', notificacionRoutes);
app.use('/api/reportes', reporteRoutes);

// ── CRON: Marcar préstamos vencidos cada hora ──
cron.schedule('0 * * * *', async () => {
  try {
    const actualizados = PrestamoModel.marcarVencidos();
    if (actualizados > 0) console.log(`[CRON] ${actualizados} préstamos marcados como VENCIDO`);
  } catch (err) {
    console.error('[CRON ERROR]', err.message);
  }
});

// ── CRON: Enviar recordatorios de devolución a las 8am (días 5 y 10) ──
cron.schedule('0 8 * * *', async () => {
  try {
    console.log('[CRON] Verificando alertas de devolución...');
    const alertas = PrestamoModel.getAlertasPendientes();
    for (const a of alertas) {
      try {
        const email = a.correo_electronico || '';
        if (!email) continue;

        await EmailService.enviarRecordatorioDevolucion({
          email,
          username: a.solicitante || a.solicitante_nombre,
          codigoCarpeta: a.codigo_carpeta,
          fechaDevolucion: '',
          diasRestantes: a.dias_restantes
        });

        console.log(`[CRON] Recordatorio enviado: ${a.codigo_carpeta} → ${email} (${a.dias_restantes} días)`);
      } catch (e) {
        console.error(`[CRON EMAIL ERROR] ${a.codigo_carpeta}: ${e.message}`);
      }
    }
    if (alertas.length > 0) console.log(`[CRON] ${alertas.length} recordatorios procesados`);
  } catch (err) {
    console.error('[CRON EMAIL ERROR]', err.message);
  }
});

app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err.stack || err.message);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
