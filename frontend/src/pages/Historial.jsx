import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Historial() {
  const [registros, setRegistros] = useState([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [filtros, setFiltros]     = useState({ entidad: '', accion: '', desde: '', hasta: '', carpeta_codigo: '' });
  const [carpetaId, setCarpetaId] = useState(null);

  const cargar = async (force = false) => {
    try {
      // Si hay filtro por código de carpeta, buscar primero el ID
      if (filtros.carpeta_codigo && !carpetaId) {
        const { data: carpetaData } = await api.get(`/carpetas?busqueda=${encodeURIComponent(filtros.carpeta_codigo)}&limit=1`, { forceRefresh: true });
        if (carpetaData.data && carpetaData.data.length > 0) {
          const id = carpetaData.data[0].id;
          setCarpetaId(id);
          // Cargar historial por carpeta
          const { data } = await api.get(`/carpetas/${id}/historial`, { forceRefresh: true });
          setRegistros(data);
          setTotal(data.length);
          return;
        } else {
          setRegistros([]);
          setTotal(0);
          return;
        }
      }

      if (carpetaId && filtros.carpeta_codigo) {
        const { data } = await api.get(`/carpetas/${carpetaId}/historial`, { forceRefresh: true });
        setRegistros(data);
        setTotal(data.length);
        return;
      }

      // Historial general
      const params = new URLSearchParams({ page, limit: 20 });
      Object.entries(filtros).forEach(([k, v]) => {
        if (v && k !== 'carpeta_codigo') params.set(k, v);
      });
      const { data } = await api.get(`/historial?${params}`, { forceRefresh: force });
      setRegistros(data.data);
      setTotal(data.total);
    } catch {
      // error handled
    }
  };

  useEffect(() => { cargar(true); }, [page, filtros]);

  const limpiarCarpeta = () => {
    setCarpetaId(null);
    setFiltros(f => ({ ...f, carpeta_codigo: '' }));
  };

  const totalPages = Math.ceil(total / 20);

  const ACCION_COLORS = {
    'INGRESO': 'bg-blue-500',
    'PRESTAMO': 'bg-amber-500',
    'CREAR_PRESTAMO': 'bg-amber-500',
    'DEVOLUCION': 'bg-emerald-500',
    'DESARCHIVAMIENTO': 'bg-purple-500',
    'CREAR': 'bg-blue-400',
    'ACTUALIZAR': 'bg-gray-400',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1>Historial de Movimientos</h1>
          <p className="text-xs text-gray-400 mt-1">Registro completo de préstamos, devoluciones y movimientos</p>
        </div>
        <span className="text-xs text-gray-400">{total} registros totales</span>
      </div>

      <div className="card mb-4 flex flex-wrap gap-3 items-end">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Buscar por Carpeta</label>
          <div className="flex gap-1">
            <input id="hist-carpeta" className="input w-36" placeholder="N° Carpeta..." value={filtros.carpeta_codigo}
              onChange={e => { setCarpetaId(null); setFiltros(f => ({ ...f, carpeta_codigo: e.target.value })); }}
            />
            {filtros.carpeta_codigo && (
              <button onClick={limpiarCarpeta} className="btn-ghost text-xs px-2">✕</button>
            )}
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Entidad</label>
          <select id="hist-entidad" className="input w-36" value={filtros.entidad} onChange={e => setFiltros(f => ({ ...f, entidad: e.target.value }))}>
            <option value="">Todas</option>
            <option value="carpetas">Carpetas</option>
            <option value="prestamos">Préstamos</option>
            <option value="usuarios">Usuarios</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Acción</label>
          <select id="hist-accion" className="input w-44" value={filtros.accion} onChange={e => setFiltros(f => ({ ...f, accion: e.target.value }))}>
            <option value="">Todas</option>
            <option value="INGRESO">Ingreso</option>
            <option value="PRESTAMO">Préstamo</option>
            <option value="DEVOLUCION">Devolución</option>
            <option value="DESARCHIVAMIENTO">Desarchivamiento</option>
            <option value="CREAR">Crear</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Desde</label>
          <input id="hist-desde" type="date" className="input w-36" value={filtros.desde} onChange={e => setFiltros(f => ({ ...f, desde: e.target.value }))} />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Hasta</label>
          <input id="hist-hasta" type="date" className="input w-36" value={filtros.hasta} onChange={e => setFiltros(f => ({ ...f, hasta: e.target.value }))} />
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header w-8"></th>
              <th className="table-header">Entidad</th>
              <th className="table-header">ID</th>
              <th className="table-header">Acción</th>
              <th className="table-header">Usuario</th>
              <th className="table-header">Fecha/Hora</th>
              <th className="table-header">Detalles</th>
            </tr>
          </thead>
          <tbody>
            {registros.length === 0 ? (
              <tr><td colSpan={7} className="table-cell text-center text-gray-400 py-8">Sin registros</td></tr>
            ) : registros.map(r => (
              <tr key={r.id} className="hover:bg-gray-50 transition-colors border-b border-gray-50">
                <td className="table-cell">
                  <span className={`w-2 h-2 rounded-full block ${ACCION_COLORS[r.accion] || 'bg-gray-400'}`}></span>
                </td>
                <td className="table-cell text-xs font-medium capitalize text-gray-600">{r.entidad}</td>
                <td className="table-cell text-xs text-gray-400">{r.entidad_id}</td>
                <td className="table-cell text-xs font-semibold text-gray-800">{r.accion}</td>
                <td className="table-cell text-xs text-gray-600">{r.username || r.usuario_id}</td>
                <td className="table-cell text-xs text-gray-400">{r.fecha_hora?.replace('T',' ').slice(0,16)}</td>
                <td className="table-cell text-xs text-gray-500 max-w-xs truncate" title={r.detalles}>{r.detalles}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtros.carpeta_codigo && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-50">
            <span className="text-xs text-gray-400">Página {page} de {totalPages || 1}</span>
            <div className="flex gap-1">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-ghost text-xs px-3 py-1">‹</button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="btn-ghost text-xs px-3 py-1">›</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
