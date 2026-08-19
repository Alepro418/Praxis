import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Truck,
  Users,
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  FolderTree,
  Tags,
  Warehouse,
  ArrowLeftRight,
  ClipboardList,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/store/auth';

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { name: 'Inventario', icon: Package, path: '/inventory', children: [
    { name: 'Productos', path: '/inventory/products' },
    { name: 'Categorías', path: '/inventory/categories' },
    { name: 'Marcas', path: '/inventory/brands' },
    { name: 'Almacenes', path: '/inventory/warehouses' },
    { name: 'Movimientos', path: '/inventory/movements' },
  ]},
  { name: 'Órdenes de Compra', icon: ClipboardList, path: '/purchasing/orders' },
  { name: 'Proveedores', icon: Truck, path: '/suppliers' },
  { name: 'Ventas', icon: ShoppingCart, path: '/sales' },
  { name: 'Clientes', icon: Users, path: '/customers' },
  { name: 'Reportes', icon: FileText, path: '/reports' },
  { name: 'Configuración', icon: Settings, path: '/settings' },
];

const childIcons: Record<string, React.ElementType> = {
  '/inventory/products': Package,
  '/inventory/categories': FolderTree,
  '/inventory/brands': Tags,
  '/inventory/warehouses': Warehouse,
  '/inventory/movements': ArrowLeftRight,
};

export function Sidebar() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-soft"
      >
        {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-64 bg-slate-900 text-white flex flex-col
          transition-transform duration-300 ease-in-out
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 h-16 border-b border-slate-800 shrink-0">
          <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center font-bold text-sm">
            P
          </div>
          <span className="text-lg font-semibold tracking-tight">Praxis</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <ul className="space-y-1">
            {navigation.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) => `
                    flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium
                    transition-all duration-150
                    ${isActive
                      ? 'bg-primary-600 text-white shadow-soft'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }
                  `}
                  onClick={() => setIsMobileOpen(false)}
                >
                  <item.icon size={20} />
                  {item.name}
                </NavLink>
                {item.children && (
                  <ul className="mt-1 ml-4 space-y-0.5 border-l border-slate-800 pl-3">
                    {item.children.map((child) => {
                      const Icon = childIcons[child.path];
                      return (
                        <li key={child.path}>
                          <NavLink
                            to={child.path}
                            className={({ isActive }) => `
                              flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm
                              transition-all duration-150
                              ${isActive
                                ? 'bg-slate-800 text-white'
                                : 'text-slate-500 hover:text-white hover:bg-slate-800/60'
                              }
                            `}
                            onClick={() => setIsMobileOpen(false)}
                          >
                            {Icon && <Icon size={16} />}
                            {child.name}
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 shrink-0">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-all duration-150"
          >
            <LogOut size={20} />
            Cerrar Sesión
          </button>
          <div className="mt-3 px-4 text-xs text-slate-500">
            <p>Usuario: {user?.name ?? 'Admin'}</p>
            <p>v2.0.0</p>
          </div>
        </div>
      </aside>
    </>
  );
}