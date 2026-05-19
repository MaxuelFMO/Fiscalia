import { useEffect, useState } from 'react';
import api from '../services/api';
import { RiFolderLine, RiFileTransferLine, RiCheckboxCircleLine, RiArchiveDrawerLine, RiAlertLine } from 'react-icons/ri';

const StatCard = ({ label, value, icon, color }) => (
  <div className="card flex items-center gap-4">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-gray-400 text-xs font-medium uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-semibold text-gray-900 mt-0.5">{value ?? '—'}</p>
    </div>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [prestamosRecientes, setPrestamosRecientes] = useState([]);

  useEffect(() => {
    const cargar = async () => {
      try {
        // Estadísticas por estado de archivo
        const { data: estadisticas } = await api.get('/carpetas/estadisticas', { forceRefresh: true });
        const map = {};
        (estadisticas || []).forEach(e => { map[e.estado_archivo] = e.total; });

        // Total general
        const { data: carpetasData } = await api.get('/carpetas?limit=1', { forceRefresh: true });
        const { data: prestamosData } = await api.get('/prestamos?estado=PENDIENTE&limit=5', { forceRefresh: true });
        const { data: vencidosData } = await api.get('/prestamos?estado=VENCIDO&limit=1', { forceRefresh: true });

        setStats({
          total: carpetasData.total || 0,
          archivoCentral: map['ARCHIVO CENTRAL'] || 0,
          prestadas: map['PRESTADO'] || 0,
          desarchivadas: map['DESARCHIVADO'] || 0,
          prestamosPendientes: prestamosData.total || 0,
          vencidos: vencidosData.total || 0,
        });
        setPrestamosRecientes(prestamosData.data || []);
      } catch (e) { console.error(e); }
    };
    cargar();
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1>Dashboard</h1>
        <p className="text-xs text-gray-400 mt-1">Resumen del Archivo Central de Carpetas Fiscales</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        <StatCard label="Archivo Central" value={stats.archivoCentral}
          icon={<RiFolderLine size={20} className="text-blue-600"/>} color="bg-blue-50" />
        <StatCard label="Prestadas" value={stats.prestadas}
          icon={<RiFileTransferLine size={20} className="text-amber-600"/>} color="bg-amber-50" />
        <StatCard label="Desarchivadas" value={stats.desarchivadas}
          icon={<RiArchiveDrawerLine size={20} className="text-purple-600"/>} color="bg-purple-50" />
        <StatCard label="Préstamos Pendientes" value={stats.prestamosPendientes}
          icon={<RiAlertLine size={20} className="text-orange-600"/>} color="bg-orange-50" />
        <StatCard label="Vencidos" value={stats.vencidos}
          icon={<RiAlertLine size={20} className="text-red-600"/>} color="bg-red-50" />
        <StatCard label="Total Carpetas" value={stats.total}
          icon={<RiCheckboxCircleLine size={20} className="text-gray-600"/>} color="bg-gray-100" />
      </div>

      {/* Préstamos pendientes recientes */}
      {prestamosRecientes.length > 0 && (
        <div className="card">
          <h2 className="mb-3">Préstamos Pendientes Recientes</h2>
          <div className="space-y-2">
            {prestamosRecientes.map(p => {
              const dias = p.dias_restantes;
              const color = dias <= 0 ? 'text-red-600' : dias <= 3 ? 'text-emerald-600' : dias <= 5 ? 'text-amber-600' : dias <= 10 ? 'text-red-600' : 'text-gray-500';
              return (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <span className="font-mono text-xs font-semibold text-gray-900">{p.codigo_carpeta}</span>
                    <span className="text-xs text-gray-400 ml-2">→ {p.solicitante || 'N/A'}</span>
                  </div>
                  <span className={`text-xs font-medium ${color}`}>
                    {dias <= 0 ? `Vencido (${Math.abs(dias)}d)` : `${dias} días restantes`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
