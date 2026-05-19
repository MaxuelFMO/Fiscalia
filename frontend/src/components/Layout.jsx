import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  RiDashboardLine, RiFolderLine, RiFileListLine,
  RiHistoryLine, RiUserLine, RiLogoutBoxLine
} from 'react-icons/ri';

const navItems = [
  { to: '/',          icon: <RiDashboardLine size={16}/>, label: 'Dashboard'  },
  { to: '/carpetas',  icon: <RiFolderLine    size={16}/>, label: 'Carpetas'   },
  { to: '/prestamos', icon: <RiFileListLine  size={16}/>, label: 'Préstamos'  },
  { to: '/historial', icon: <RiHistoryLine   size={16}/>, label: 'Historial'  },
  { to: '/usuarios',  icon: <RiUserLine      size={16}/>, label: 'Usuarios'   },
];

export default function Layout() {
  const { usuario, logout } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-56 bg-white border-r border-gray-100 flex flex-col flex-shrink-0">
        <div className="px-5 py-5 border-b border-gray-100">
          <h1 className="text-gray-900 text-sm font-semibold tracking-tight">Carpetas Fiscales</h1>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-gray-100">
          <p className="text-gray-400 text-xs mb-3 truncate">{usuario?.username}</p>
          <button onClick={logout} className="sidebar-link w-full">
            <RiLogoutBoxLine size={14}/> Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-end">
          <span className="text-xs text-gray-400">{usuario?.username}</span>
        </header>
        <main className="flex-1 overflow-y-auto bg-gray-50 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
