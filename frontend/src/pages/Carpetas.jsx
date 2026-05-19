import { useEffect, useState } from 'react';
import api, { invalidateCache } from '../services/api';
import toast from 'react-hot-toast';
import { RiAddLine, RiSearchLine, RiDownloadLine, RiHistoryLine, RiArchiveDrawerLine } from 'react-icons/ri';

const BADGE_CLASS = {
  'ARCHIVO CENTRAL': 'badge badge-archivo',
  'PRESTADO':        'badge badge-prestado',
  'DEVUELTO':        'badge badge-devuelto',
  'DESARCHIVADO':    'badge badge-desarchivado',
};

export default function Carpetas() {
  const [carpetas, setCarpetas]       = useState([]);
  const [total, setTotal]             = useState(0);
  const [busqueda, setBusqueda]       = useState('');
  const [estadoArchivo, setEstadoArchivo] = useState('');
  const [page, setPage]               = useState(1);
  const [showModal, setShowModal]     = useState(false);
  const [showHistorial, setShowHistorial] = useState(null);
  const [historial, setHistorial]     = useState([]);
  const [fiscalias, setFiscalias]     = useState([]);
  const [despachos, setDespachos]     = useState([]);
  const [form, setForm] = useState({
    codigo_carpeta: '', imputado: '', agraviado: '', delito: '',
    fiscalia_id: '', despacho_id: '', estado_fiscal: '', responsable: '',
    folios: '', correo_electronico: ''
  });

  const cargar = async (force = false) => {
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (busqueda)      params.set('busqueda', busqueda);
      if (estadoArchivo) params.set('estado_archivo', estadoArchivo);
      const { data } = await api.get(`/carpetas?${params}`, { forceRefresh: force });
      setCarpetas(data.data);
      setTotal(data.total);
    } catch (e) { toast.error('Error al cargar carpetas'); }
  };

  useEffect(() => { cargar(true); }, [page, busqueda, estadoArchivo]);
  useEffect(() => { api.get('/fiscalias').then(r => setFiscalias(r.data)); }, []);

  const onFiscaliaChange = async id => {
    setForm(f => ({ ...f, fiscalia_id: id, despacho_id: '' }));
    if (id) {
      const r = await api.get(`/despachos?fiscalia_id=${id}`);
      setDespachos(r.data);
    } else {
      setDespachos([]);
    }
  };

  const crearCarpeta = async e => {
    e.preventDefault();
    try {
      await api.post('/carpetas', { ...form, folios: +form.folios || 0 });
      toast.success('Carpeta registrada en Archivo Central');
      setShowModal(false);
      setForm({ codigo_carpeta: '', imputado: '', agraviado: '', delito: '', fiscalia_id: '', despacho_id: '', estado_fiscal: '', responsable: '', folios: '', correo_electronico: '' });
      invalidateCache('/carpetas');
      cargar(true);
    } catch (err) { toast.error(err.response?.data?.error || 'Error al crear carpeta'); }
  };

  const verHistorial = async (carpeta) => {
    try {
      const { data } = await api.get(`/carpetas/${carpeta.id}/historial`, { forceRefresh: true });
      setHistorial(data);
      setShowHistorial(carpeta);
    } catch { toast.error('Error al cargar historial'); }
  };

  const desarchivar = async (id) => {
    if (!window.confirm('¿Confirmar DESARCHIVAMIENTO? Esta acción es irreversible: la carpeta ya no podrá ser devuelta al archivo.')) return;
    try {
      await api.patch(`/carpetas/${id}/desarchivar`);
      toast.success('Carpeta desarchivada');
      invalidateCache('/carpetas');
      cargar(true);
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
  };

  const totalPages = Math.ceil(total / 15);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1>Carpetas Fiscales</h1>
          <p className="text-xs text-gray-400 mt-1">Archivo Central — Ingreso y Consulta</p>
        </div>
        <div className="flex gap-2">
          <a href="/api/reportes/carpetas/pdf" target="_blank" className="btn-ghost text-sm flex items-center gap-1"><RiDownloadLine/> PDF</a>
          <a href="/api/reportes/carpetas/excel" target="_blank" className="btn-ghost text-sm flex items-center gap-1"><RiDownloadLine/> Excel</a>
          <button id="btn-nueva-carpeta" onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-1">
            <RiAddLine/> Ingresar Carpeta
          </button>
        </div>
      </div>

      {/* Filtros de búsqueda */}
      <div className="card mb-4 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-48">
          <RiSearchLine className="text-gray-300"/>
          <input id="carpeta-busqueda" className="input" placeholder="Buscar por código, imputado, agraviado, responsable, delito..." value={busqueda} onChange={e => { setBusqueda(e.target.value); setPage(1); }}/>
        </div>
        <select id="carpeta-estado" className="input w-48" value={estadoArchivo} onChange={e => { setEstadoArchivo(e.target.value); setPage(1); }}>
          <option value="">Todos los estados</option>
          <option value="ARCHIVO CENTRAL">Archivo Central</option>
          <option value="PRESTADO">Prestado</option>
          <option value="DEVUELTO">Devuelto</option>
          <option value="DESARCHIVADO">Desarchivado</option>
        </select>
      </div>

      {/* Tabla de carpetas */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">N° Carpeta</th>
                <th className="table-header">Imputado</th>
                <th className="table-header">Agraviado</th>
                <th className="table-header">Delito</th>
                <th className="table-header">Fiscalía</th>
                <th className="table-header">Despacho</th>
                <th className="table-header">Estado Archivo</th>
                <th className="table-header">Responsable</th>
                <th className="table-header">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {carpetas.length === 0 ? (
                <tr><td colSpan={9} className="table-cell text-center text-gray-400 py-8">Sin resultados</td></tr>
              ) : carpetas.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors border-b border-gray-50">
                  <td className="table-cell font-mono text-xs font-semibold text-gray-900">{c.codigo_carpeta}</td>
                  <td className="table-cell text-xs text-gray-700">{c.imputado || '—'}</td>
                  <td className="table-cell text-xs text-gray-700">{c.agraviado || '—'}</td>
                  <td className="table-cell text-xs text-gray-600">{c.delito || '—'}</td>
                  <td className="table-cell text-xs text-gray-600">{c.fiscalia}</td>
                  <td className="table-cell text-xs text-gray-600">{c.despacho}</td>
                  <td className="table-cell">
                    <span className={BADGE_CLASS[c.estado_archivo] || 'badge'}>
                      {c.estado_archivo}
                    </span>
                  </td>
                  <td className="table-cell text-xs text-gray-600">{c.responsable || '—'}</td>
                  <td className="table-cell">
                    <div className="flex gap-1">
                      <button onClick={() => verHistorial(c)} className="text-xs text-primary hover:underline font-medium flex items-center gap-0.5" title="Ver historial">
                        <RiHistoryLine size={12}/> Historial
                      </button>
                      {(c.estado_archivo === 'ARCHIVO CENTRAL') && (
                        <button onClick={() => desarchivar(c.id)} className="text-xs text-purple-600 hover:underline font-medium flex items-center gap-0.5 ml-2" title="Desarchivar">
                          <RiArchiveDrawerLine size={12}/> Desarchivar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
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

      {/* Modal: Registrar Carpeta */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content-wide">
            <h2 className="mb-4 text-lg font-semibold">Ingreso de Carpeta al Archivo Central</h2>
            <form onSubmit={crearCarpeta} className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">N° Carpeta Fiscal *</label>
                  <input id="form-codigo" className="input" placeholder="Ej: 01 12-2026" value={form.codigo_carpeta} onChange={e => setForm(f => ({ ...f, codigo_carpeta: e.target.value }))} required />
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Delito</label>
                  <input className="input" placeholder="Ej: ROBO SIMPLE" value={form.delito} onChange={e => setForm(f => ({ ...f, delito: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Imputado</label>
                  <input className="input" placeholder="Nombre del imputado" value={form.imputado} onChange={e => setForm(f => ({ ...f, imputado: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Agraviado</label>
                  <input className="input" placeholder="Nombre del agraviado" value={form.agraviado} onChange={e => setForm(f => ({ ...f, agraviado: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Fiscalía *</label>
                  <select id="form-fiscalia" className="input" value={form.fiscalia_id} onChange={e => onFiscaliaChange(e.target.value)} required>
                    <option value="">Seleccionar...</option>
                    {fiscalias.map(f => <option key={f.id} value={f.id}>{f.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Despacho *</label>
                  <select id="form-despacho" className="input" value={form.despacho_id} onChange={e => setForm(f => ({ ...f, despacho_id: e.target.value }))} required disabled={!form.fiscalia_id}>
                    <option value="">Seleccionar fiscalía primero...</option>
                    {despachos.map(d => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Estado Fiscal</label>
                  <input className="input" placeholder="Ej: CONSENTIDO, EN TRAMITE" value={form.estado_fiscal} onChange={e => setForm(f => ({ ...f, estado_fiscal: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Fiscal Responsable</label>
                  <input className="input" placeholder="Nombre completo" value={form.responsable} onChange={e => setForm(f => ({ ...f, responsable: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Folios</label>
                  <input type="number" className="input" placeholder="Cantidad" value={form.folios} onChange={e => setForm(f => ({ ...f, folios: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Correo Electrónico</label>
                  <input type="email" className="input" placeholder="correo@fiscalia.gob" value={form.correo_electronico} onChange={e => setForm(f => ({ ...f, correo_electronico: e.target.value }))} />
                </div>
              </div>
              <div className="flex gap-2 pt-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-ghost flex-1">Cancelar</button>
                <button id="form-submit" type="submit" className="btn-primary flex-1">Registrar en Archivo Central</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Historial de Movimientos */}
      {showHistorial && (
        <div className="modal-overlay" onClick={() => setShowHistorial(null)}>
          <div className="modal-content-wide" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold">Historial de Movimientos</h2>
                <p className="text-xs text-gray-400 mt-0.5">Carpeta: {showHistorial.codigo_carpeta} — {showHistorial.imputado || 'N/A'}</p>
              </div>
              <button onClick={() => setShowHistorial(null)} className="btn-ghost text-xs">✕ Cerrar</button>
            </div>
            {historial.length === 0 ? (
              <p className="text-gray-400 text-sm py-8 text-center">Sin movimientos registrados</p>
            ) : (
              <div className="space-y-2">
                {historial.map((h, i) => (
                  <div key={h.id || i} className="flex gap-3 items-start py-2 border-b border-gray-50">
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                      h.accion === 'INGRESO' ? 'bg-blue-500' :
                      h.accion === 'PRESTAMO' ? 'bg-amber-500' :
                      h.accion === 'DEVOLUCION' ? 'bg-emerald-500' :
                      h.accion === 'DESARCHIVAMIENTO' ? 'bg-purple-500' :
                      'bg-gray-400'
                    }`}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800">{h.accion}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{h.detalles || '—'}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {h.fecha_hora?.replace('T',' ').slice(0,16)} — por {h.username || 'sistema'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
