const router = require('express').Router();
const PDFDoc = require('pdfkit');
const Excel = require('exceljs');
const { getDB } = require('../db');

// ── Reporte PDF de Carpetas ──
router.get('/carpetas/pdf', (req, res) => {
  try {
    const carpetas = getDB().prepare(`
      SELECT c.codigo_carpeta, c.imputado, c.agraviado, c.delito,
             c.estado_archivo, c.responsable, c.folios,
             f.nombre as fiscalia, d.nombre as despacho, c.fecha_registro
      FROM carpetas c
      JOIN fiscalias f ON c.fiscalia_id = f.id
      JOIN despachos d ON c.despacho_id = d.id
      ORDER BY c.fecha_registro DESC
    `).all();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte_carpetas.pdf"');

    const doc = new PDFDoc({ margin: 30, size: 'A4', layout: 'landscape' });
    doc.pipe(res);
    doc.fontSize(16).text('REPORTE DE CARPETAS FISCALES - ARCHIVO CENTRAL', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(9).text(`Generado: ${new Date().toLocaleString('es-PE')}`, { align: 'right' });
    doc.moveDown();

    // Table header
    const startX = 30;
    let y = doc.y;
    const cols = [
      { label: 'N° Carpeta', w: 70 },
      { label: 'Imputado', w: 100 },
      { label: 'Agraviado', w: 100 },
      { label: 'Delito', w: 80 },
      { label: 'Fiscalía', w: 80 },
      { label: 'Despacho', w: 50 },
      { label: 'Responsable', w: 100 },
      { label: 'Folios', w: 40 },
      { label: 'Estado', w: 80 },
    ];

    doc.fontSize(7).font('Helvetica-Bold');
    let x = startX;
    cols.forEach(c => { doc.text(c.label, x, y, { width: c.w }); x += c.w + 5; });
    y += 15;
    doc.moveTo(startX, y).lineTo(startX + 750, y).stroke();
    y += 5;

    doc.font('Helvetica').fontSize(7);
    carpetas.forEach(c => {
      if (y > 550) { doc.addPage(); y = 30; }
      x = startX;
      const row = [c.codigo_carpeta, c.imputado||'', c.agraviado||'', c.delito||'',
                   c.fiscalia, c.despacho, c.responsable||'', String(c.folios||0), c.estado_archivo];
      row.forEach((val, i) => { doc.text(val, x, y, { width: cols[i].w }); x += cols[i].w + 5; });
      y += 14;
    });

    doc.end();
  } catch (err) {
    console.error('[REPORTE PDF ERROR]', err.message);
    res.status(500).json({ error: 'Error al generar PDF' });
  }
});

// ── Reporte Excel de Carpetas ──
router.get('/carpetas/excel', async (req, res) => {
  try {
    const carpetas = getDB().prepare(`
      SELECT c.codigo_carpeta, c.imputado, c.agraviado, c.delito,
             c.estado_archivo, c.estado_fiscal, c.responsable, c.folios,
             c.correo_electronico, f.nombre as fiscalia, d.nombre as despacho, c.fecha_registro
      FROM carpetas c
      JOIN fiscalias f ON c.fiscalia_id = f.id
      JOIN despachos d ON c.despacho_id = d.id
      ORDER BY c.fecha_registro DESC
    `).all();

    const wb = new Excel.Workbook();
    const ws = wb.addWorksheet('Carpetas');
    ws.columns = [
      { header: 'N° Carpeta Fiscal', key: 'codigo_carpeta',     width: 18 },
      { header: 'Imputado',          key: 'imputado',            width: 25 },
      { header: 'Agraviado',         key: 'agraviado',           width: 25 },
      { header: 'Delito',            key: 'delito',              width: 20 },
      { header: 'Fiscalía',          key: 'fiscalia',            width: 25 },
      { header: 'Despacho',          key: 'despacho',            width: 12 },
      { header: 'Estado Fiscal',     key: 'estado_fiscal',       width: 15 },
      { header: 'Responsable',       key: 'responsable',         width: 25 },
      { header: 'Folios',            key: 'folios',              width: 10 },
      { header: 'Correo',            key: 'correo_electronico',  width: 25 },
      { header: 'Estado Archivo',    key: 'estado_archivo',      width: 18 },
      { header: 'Fecha Registro',    key: 'fecha_registro',      width: 18 },
    ];
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    carpetas.forEach(c => ws.addRow(c));

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte_carpetas.xlsx"');
    await wb.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('[REPORTE EXCEL ERROR]', err.message);
    res.status(500).json({ error: 'Error al generar Excel' });
  }
});

// ── Reporte PDF de Préstamos con Alertas de Color ──
router.get('/prestamos/pdf', (req, res) => {
  try {
    const prestamos = getDB().prepare(`
      SELECT p.*, c.codigo_carpeta, c.imputado, c.responsable,
        f.nombre as fiscalia_carpeta,
        CASE
          WHEN p.estado = 'DEVUELTO' THEN 0
          ELSE CAST(julianday(p.fecha_devolucion_esperada) - julianday('now') AS INTEGER)
        END as dias_restantes
      FROM prestamos p
      JOIN carpetas c ON p.carpeta_id = c.id
      JOIN fiscalias f ON c.fiscalia_id = f.id
      ORDER BY p.fecha_prestamo DESC
    `).all();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte_prestamos.pdf"');

    const doc = new PDFDoc({ margin: 30, size: 'A4', layout: 'landscape' });
    doc.pipe(res);
    doc.fontSize(16).text('REPORTE DE PRÉSTAMOS - ARCHIVO CENTRAL', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(9).text(`Generado: ${new Date().toLocaleString('es-PE')}`, { align: 'right' });
    doc.moveDown();

    prestamos.forEach(p => {
      const color = p.estado === 'DEVUELTO' ? '#6b7280' :
                    p.dias_restantes <= 0 ? '#ef4444' :
                    p.dias_restantes <= 3 ? '#22c55e' :
                    p.dias_restantes <= 5 ? '#eab308' :
                    p.dias_restantes <= 10 ? '#ef4444' : '#6b7280';

      doc.fontSize(10).fillColor(color)
        .text(`[${p.estado}] ${p.codigo_carpeta} → ${p.solicitante || 'N/A'} | ${p.dias_restantes} días restantes`);
      doc.fontSize(8).fillColor('#4b5563')
        .text(`  Fiscalía: ${p.fiscalia_solicitante || 'N/A'} | Motivo: ${p.motivo_prestamo || 'N/A'} | Préstamo: ${p.fecha_prestamo?.slice(0,10)}`);
      doc.moveDown(0.3);
    });

    doc.end();
  } catch (err) {
    console.error('[REPORTE PRESTAMOS PDF ERROR]', err.message);
    res.status(500).json({ error: 'Error al generar PDF de préstamos' });
  }
});

// ── Reporte de Devoluciones ──
router.get('/devoluciones/pdf', (req, res) => {
  try {
    const devoluciones = getDB().prepare(`
      SELECT p.*, c.codigo_carpeta, c.imputado, c.responsable
      FROM prestamos p
      JOIN carpetas c ON p.carpeta_id = c.id
      WHERE p.estado = 'DEVUELTO'
      ORDER BY p.fecha_devolucion_real DESC
    `).all();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="reporte_devoluciones.pdf"');

    const doc = new PDFDoc({ margin: 30 });
    doc.pipe(res);
    doc.fontSize(16).text('REPORTE DE DEVOLUCIONES - ARCHIVO CENTRAL', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(9).text(`Generado: ${new Date().toLocaleString('es-PE')}`, { align: 'right' });
    doc.moveDown();

    devoluciones.forEach(d => {
      doc.fontSize(10).fillColor('#0f172a')
        .text(`${d.codigo_carpeta} - ${d.solicitante || 'N/A'}`);
      doc.fontSize(8).fillColor('#4b5563')
        .text(`  Préstamo: ${d.fecha_prestamo?.slice(0,10)} → Devolución: ${d.fecha_devolucion_real?.slice(0,10)} | ${d.observaciones || ''}`);
      doc.moveDown(0.3);
    });

    doc.end();
  } catch (err) {
    console.error('[REPORTE DEVOLUCIONES PDF ERROR]', err.message);
    res.status(500).json({ error: 'Error al generar PDF de devoluciones' });
  }
});

module.exports = router;
