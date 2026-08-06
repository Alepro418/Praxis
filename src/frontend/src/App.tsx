import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Login } from './pages/Login';

function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Panel de Control</h1>
        <span className="text-sm text-slate-500">Bienvenido, Administrador</span>
      </div>
      
      {/* Placeholder para métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-2xl shadow-soft p-6">
            <div className="h-8 bg-slate-200 rounded-lg animate-pulse-skeleton w-1/2 mb-2"></div>
            <div className="h-10 bg-slate-100 rounded-lg animate-pulse-skeleton w-3/4"></div>
          </div>
        ))}
      </div>

      {/* Placeholder para tabla */}
      <div className="bg-white rounded-2xl shadow-soft p-6">
        <div className="h-6 bg-slate-200 rounded-lg animate-pulse-skeleton w-1/4 mb-4"></div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse-skeleton"></div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inventory" element={<div className="text-slate-600">Inventario</div>} />
          <Route path="/sales" element={<div className="text-slate-600">Ventas</div>} />
          <Route path="/suppliers" element={<div className="text-slate-600">Proveedores</div>} />
          <Route path="/customers" element={<div className="text-slate-600">Clientes</div>} />
          <Route path="/reports" element={<div className="text-slate-600">Reportes</div>} />
          <Route path="/settings" element={<div className="text-slate-600">Configuración</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}~