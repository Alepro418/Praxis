import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/inventory/Products';
import { Categories } from './pages/inventory/Categories';
import { Brands } from './pages/inventory/Brands';
import { Warehouses } from './pages/inventory/Warehouses';
import { StockMovements } from './pages/inventory/StockMovements';
import { Suppliers } from './pages/purchasing/Suppliers';
import { PurchaseOrders } from './pages/purchasing/PurchaseOrders';
import { useAuthStore } from './store/auth';

function ProtectedRoute() {
  const token = useAuthStore((state) => state.token);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inventory" element={<Products />} />
            <Route path="/inventory/products" element={<Products />} />
            <Route path="/inventory/categories" element={<Categories />} />
            <Route path="/inventory/brands" element={<Brands />} />
            <Route path="/inventory/warehouses" element={<Warehouses />} />
            <Route path="/inventory/movements" element={<StockMovements />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/purchasing/orders" element={<PurchaseOrders />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}