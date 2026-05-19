import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]       = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <h1 className="text-gray-900 text-2xl font-semibold tracking-tight">Carpetas Fiscales</h1>
          <p className="text-gray-400 mt-1 text-sm">Sistema de Gestión Documental</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-100 p-6">
          <h2 className="text-gray-800 text-base font-medium mb-5">Iniciar Sesión</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Usuario</label>
              <input
                id="login-username"
                type="text"
                className="input"
                placeholder="Ingresa tu usuario"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wide block mb-1">Contraseña</label>
              <input
                id="login-password"
                type="password"
                className="input"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white font-medium py-2.5 rounded-lg text-sm
                         hover:bg-primary-light active:scale-[0.98] transition-all duration-150
                         disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Autenticando...' : 'Ingresar al Sistema'}
            </button>
          </form>
        </div>
        <p className="text-center text-gray-300 text-xs mt-6">© 2026 Fiscalía General · v1.0</p>
      </div>
    </div>
  );
}
