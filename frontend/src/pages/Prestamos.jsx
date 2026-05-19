import { useEffect, useState } from 'react';
import api, { invalidateCache } from '../services/api';
import toast from 'react-hot-toast';
import { RiAddLine, RiDownloadLine } from 'react-icons/ri';

const DOT_COLORS = {
  PENDIENTE: 'bg-amber-500',
  DEVUELTO: 'bg-green-500',
  VENCIDO: 'bg-red-500'
};

const ALERTA_DOT = {
  green: 'bg-emerald-500',
  yellow: 'bg-amber-400',
  red: 'bg-red-500',
  gray: 'bg-gray-300'
};

function getAlertaInfo(p) {
  if (p.estado === 'DEVUELTO') return { color: 'gray', label: 'Devuelto', dias: 0 };
  const dias = p.dias_restantes;
  if (dias <= 0) return { color: 'red', label: `Vencido (${Math.abs(dias)}d)`, dias };
  if (dias <= 3) return { color: 'green', label: `${dias}d — A tiempo`, dias };
  if (dias <= 5) return { color: 'yellow', label: `${dias}d — Próximo a vencer`, dias };
  if (dias <= 10) return { color: 'red', label: `${dias}d — Urgente`, dias };
  return { color: 'gray', label: `${dias}d`, dias };
}

export default function Prestamos() {
  const [prestamos, setPrestamos]       = useState([]);
  const [total, setTotal]               = useState(0);
  const [page, setPage]                 = useState(1);
  const [estado, setEstado]             = useState('');
  const [showModal, setShowModal]       = useState(false);
  const [carpetasDisponibles, setCarpetasDisponibles] = useState([]);
  const [fiscalias, setFiscalias]       = useState([]);
  const [form, setForm] = useState({
    carpeta_id: '', fiscalia_solicitante: '', solicitante: '',
    motivo_prestamo: '', fecha_devolucion_esperada: '', observaciones: ''
  });

  const cargar = async () => {
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (estado) params.set('estado', estado);
      const { data } = await api.get(`/prestamos?${params}`, { forceRefresh: true });
      setPrestamos(data.data);
      setTotal(data.total);
    } catch { toast.error('Error al cargar préstamos'); }
  };

  useEffect(() => { cargar(); }, [page, estado]);

  const abrirModal = async () => {
    try {
      // Cargar solo carpetas disponibles (ARCHIVO CENTRAL)
      const { data } = await api.get('/carpetas?estado_archivo=ARCHIVO CENTRAL&limit=200', { forceRefresh: true });
      setCarpetasDisponibles(data.data || []);
      const { data: fiscData } = await api.get('/fiscalias');
      setFiscalias(fiscData || []);
      setShowModal(true);
    } catch { toast.error('Error al cargar datos'); }
  };

  const registrar = async e => {
    e.preventDefault();
    try {
      await api.post('/prestamos', form);
      toast.success('Préstamo registrado');
      setShowModal(false);
      setForm({ carpeta_id: '', fiscalia_solicitante: '', solicitante: '', motivo_prestamo: '', fecha_devolucion_esperada: '', observaciones: '' });
      invalidateCache('/prestamos');
      invalidateCache('/carpetas');
      cargar();
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
  };

  const devolver = async (id) => {
    if (!window.confirm('¿Confirmar devolución de esta carpeta? Se verificará y devolverá al Archivo Central.')) return;
    try {
      await api.patch(`/prestamos/${id}/devolver`, { observaciones: 'Devolución verificada por usuario' });
      toast.success('Devolución registrada — Carpeta devuelta al Archivo Central');
      invalidateCache('/prestamos');
      invalidateCache('/carpetas');
      cargar();
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
  };

  const totalPages = Math.ceil(total / 15);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1>Préstamos y Devoluciones</h1>
          <p className="text-xs text-gray-400 mt-1">Control de préstamos de carpetas fiscales</p>
        </div>
        <div className="flex gap-2">
          <a href="/api/reportes/prestamos/pdf" target="_blank" className="btn-ghost text-sm flex items-center gap-1"><RiDownloadLine/> Reporte PDF</a>
          <a href="/api/reportes/devoluciones/pdf" target="_blank" className="btn-ghost text-sm flex items-center gap-1"><RiDownloadLine/> Devoluciones</a>
          <button id="btn-nuevo-prestamo" onClick={abrirModal} className="btn-primary flex items-center gap-1">
            <RiAddLine/> Nuevo Préstamo
          </button>
        </div>
      </div>

      {/* Leyenda de alertas */}
      <div className="card mb-4 flex flex-wrap items-center gap-4">
        <select id="prestamo-estado" className="input w-48" value={estado} onChange={e => { setEstado(e.target.value); setPage(1); }}>
          <option value="">Todos los estados</option>
          <option value="PENDIENTE">Pendiente</option>
          <option value="DEVUELTO">Devuelto</option>
          <option value="VENCIDO">Vencido</option>
        </select>
        <div className="flex gap-4 text-xs ml-auto">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> ≤3 días</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400"></span> ≤5 días</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500"></span> ≤10 días / Vencido</span>
        </div>
      </div>

      {/* Tabla de préstamos */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">N° Carpeta</th>
                <th className="table-header">Fiscalía Solicitante</th>
                <th className="table-header">Solicitante</th>
                <th className="table-header">Motivo</th>
                <th className="table-header">Fecha Préstamo</th>
                <th className="table-header">Estado</th>
                <th className="table-header">Plazo Alerta</th>
                <th className="table-header">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {prestamos.length === 0 ? (
                <tr><td colSpan={8} className="table-cell text-center text-gray-400 py-8">Sin préstamos registrados</td></tr>
              ) : prestamos.map(p => {
                const alerta = getAlertaInfo(p);
                return (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors border-b border-gray-50">
                    <td className="table-cell font-mono text-xs font-semibold text-gray-900">{p.codigo_carpeta}</td>
                    <td className="table-cell text-xs text-gray-600">{p.fiscalia_solicitante || '—'}</td>
                    <td className="table-cell text-xs text-gray-700 font-medium">{p.solicitante || '—'}</td>
                    <td className="table-cell text-xs text-gray-500">{p.motivo_prestamo || '—'}</td>
                    <td className="table-cell text-xs text-gray-400">{p.fecha_prestamo?.slice(0,10)}</td>
                    <td className="table-cell">
                      <span className="flex items-center gap-1.5 text-xs text-gray-600">
                        <span className={`w-1.5 h-1.5 rounded-full ${DOT_COLORS[p.estado] || 'bg-gray-400'}`}></span>
                        {p.estado}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className="flex items-center gap-1.5 text-xs">
                        <span className={`w-2.5 h-2.5 rounded-full ${ALERTA_DOT[alerta.color]}`}></span>
                        <span className={`font-medium ${
                          alerta.color === 'red' ? 'text-red-600' :
                          alerta.color === 'yellow' ? 'text-amber-600' :
                          alerta.color === 'green' ? 'text-emerald-600' :
                          'text-gray-400'
                        }`}>
                          {alerta.label}
                        </span>
                      </span>
                    </td>
                    <td className="table-cell">
                      {(p.estado === 'PENDIENTE' || p.estado === 'VENCIDO') && (
                        <button onClick={() => devolver(p.id)} className="btn-success text-xs px-3 py-1">
                          Devolver
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-50">
          <span className="text-xs text-gray-400">{total} registros</span>
          <div className="flex gap-1">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-ghost text-xs px-3 py-1">‹ Anterior</button>
            <span className="text-xs text-gray-400 px-2 py-1">{page}/{totalPages || 1}</span>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="btn-ghost text-xs px-3 py-1">Siguiente ›</button>
          </div>
        </div>
      </div>

      {/* Modal: Registrar Préstamo */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="mb-4 text-lg font-semibold">Registrar Préstamo de Carpeta</h2>
            <form onSubmit={registrar} className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Carpeta a Prestar *</label>
                <select id="form-carpeta-id" className="input" value={form.carpeta_id} onChange={e => setForm(f => ({ ...f, carpeta_id: e.target.value }))} required>
                  <option value="">Seleccionar carpeta disponible...</option>
                  {carpetasDisponibles.map(c => (
                    <option key={c.id} value={c.id}>{c.codigo_carpeta} — {c.imputado || 'N/A'} ({c.responsable || ''})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Fiscalía Solicitante</label>
                <select className="input" value={form.fiscalia_solicitante} onChange={e => setForm(f => ({ ...f, fiscalia_solicitante: e.target.value }))}>
                  <option value="">Seleccionar...</option>
                  {fiscalias.map(f => <option key={f.id} value={f.nombre}>{f.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Solicitante *</label>
                <input id="form-solicitante" className="input" placeholder="Nombre completo del solicitante" value={form.solicitante} onChange={e => setForm(f => ({ ...f, solicitante: e.target.value }))} required />
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Motivo de Préstamo</label>
                <input className="input" placeholder="Ej: COPIA DE ACTUADOS" value={form.motivo_prestamo} onChange={e => setForm(f => ({ ...f, motivo_prestamo: e.target.value }))} />
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Fecha de Devolución Esperada *</label>
                <input id="form-fecha" type="date" className="input" value={form.fecha_devolucion_esperada} onChange={e => setForm(f => ({ ...f, fecha_devolucion_esperada: e.target.value }))} required />
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Observaciones</label>
                <textarea className="input" rows={2} value={form.observaciones} onChange={e => setForm(f => ({ ...f, observaciones: e.target.value }))} />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-ghost flex-1">Cancelar</button>
                <button type="submit" className="btn-primary flex-1">Registrar Préstamo</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
