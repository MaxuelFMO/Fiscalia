import { useEffect, useState } from 'react';
import api, { invalidateCache } from '../services/api';
import toast from 'react-hot-toast';

export default function Usuarios() {
  const [usuarios, setUsuarios]   = useState([]);
  const [roles, setRoles]         = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', email: '', rol_id: '' });

  const cargar = async (force = false) => {
    try {
      const [u, r] = await Promise.all([
        api.get('/usuarios', { forceRefresh: force }),
        api.get('/usuarios/roles', { forceRefresh: force })
      ]);
      setUsuarios(u.data);
      setRoles(r.data);
    } catch { toast.error('Error al cargar usuarios'); }
  };

  useEffect(() => { cargar(true); }, []);

  const registrar = async e => {
    e.preventDefault();
    try {
      await api.post('/auth/registrar', form);
      toast.success('Usuario creado');
      setShowModal(false);
      setForm({ username: '', password: '', email: '', rol_id: '' });
      invalidateCache('/usuarios');
      cargar(true);
    } catch (err) { toast.error(err.response?.data?.error || 'Error'); }
  };

  const toggleEstado = async (id, activo) => {
    try {
      await api.patch(`/usuarios/${id}/estado`, { activo: !activo });
      toast.success('Estado actualizado');
      invalidateCache('/usuarios');
      cargar(true);
    } catch { toast.error('Error'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1>Gestión de Usuarios</h1>
        <button id="btn-nuevo-usuario" onClick={() => setShowModal(true)} className="btn-primary">+ Nuevo Usuario</button>
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header">Usuario</th>
              <th className="table-header">Email</th>
              <th className="table-header">Rol</th>
              <th className="table-header">Estado</th>
              <th className="table-header">Creado</th>
              <th className="table-header">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map(u => (
              <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                <td className="table-cell font-medium text-gray-900">{u.username}</td>
                <td className="table-cell text-xs text-gray-500">{u.email}</td>
                <td className="table-cell text-xs text-gray-600">{u.rol}</td>
                <td className="table-cell">
                  <span className="flex items-center gap-1.5 text-xs text-gray-600">
                    <span className={`w-1.5 h-1.5 rounded-full ${u.activo ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="table-cell text-xs text-gray-400">{u.creado_en?.slice(0,10)}</td>
                <td className="table-cell">
                  <button onClick={() => toggleEstado(u.id, u.activo)} className="text-xs text-primary hover:underline">
                    {u.activo ? 'Desactivar' : 'Activar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg border border-gray-100 w-full max-w-md p-5">
            <h2 className="mb-4">Nuevo Usuario</h2>
            <form onSubmit={registrar} className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Nombre de usuario *</label>
                <input id="form-username" className="input" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} required />
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Correo electrónico *</label>
                <input id="form-email" type="email" className="input" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Contraseña *</label>
                <input id="form-password" type="password" className="input" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Rol *</label>
                <select id="form-rol" className="input" value={form.rol_id} onChange={e => setForm(f => ({ ...f, rol_id: e.target.value }))} required>
                  <option value="">Seleccionar rol...</option>
                  {roles.map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-ghost flex-1">Cancelar</button>
                <button type="submit" className="btn-primary flex-1">Crear Usuario</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
