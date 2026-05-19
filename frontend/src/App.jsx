import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout    from './components/Layout';
import Login     from './pages/Login';
import Dashboard from './pages/Dashboard';
import Carpetas  from './pages/Carpetas';
import Prestamos from './pages/Prestamos';
import Historial from './pages/Historial';
import Usuarios  from './pages/Usuarios';

const PrivateRoute = ({ children }) => {
  const { usuario, cargando } = useAuth();
  if (cargando) return <div className="flex items-center justify-center h-screen text-primary">Cargando...</div>;
  return usuario ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="carpetas"  element={<Carpetas />} />
          <Route path="prestamos" element={<Prestamos />} />
          <Route path="historial" element={<Historial />} />
          <Route path="usuarios"  element={<Usuarios />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
