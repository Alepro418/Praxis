import { useEffect, useState } from 'react';
import { Package, Truck, ClipboardList, Boxes } from 'lucide-react';
import { inventoryApi } from '@/api/inventory';
import { purchasingApi } from '@/api/purchasing';
import { getErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth';

export function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState<{ products: number; suppliers: number; orders: number; stock: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      inventoryApi.getProducts({ per_page: 1 }),
      purchasingApi.getSuppliers({ per_page: 1 }),
      purchasingApi.getPurchaseOrders({ per_page: 1 }),
    ])
      .then(([products, suppliers, orders]) => {
        setStats({
          products: products.meta.total,
          suppliers: suppliers.meta.total,
          orders: orders.meta.total,
          stock: 0,
        });
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const cards = [
    { label: 'Productos', value: stats?.products ?? 0, icon: Package },
    { label: 'Proveedores', value: stats?.suppliers ?? 0, icon: Truck },
    { label: 'Órdenes de Compra', value: stats?.orders ?? 0, icon: ClipboardList },
    { label: 'Stock', value: stats?.stock ?? 0, icon: Boxes },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Panel de Control</h1>
        <span className="text-sm text-slate-500">Bienvenido, {user?.name ?? 'Administrador'}</span>
      </div>

      {error && <div className="px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl shadow-soft p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-500">{card.label}</span>
              <card.icon size={20} className="text-primary-600" />
            </div>
            <div className="text-3xl font-bold text-slate-900">{card.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-soft p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Módulos disponibles</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-50 rounded-xl">
            <h3 className="font-medium text-slate-800 mb-1">Inventario</h3>
            <p className="text-sm text-slate-500">Productos, categorías, marcas, almacenes y movimientos de stock.</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl">
            <h3 className="font-medium text-slate-800 mb-1">Compras</h3>
            <p className="text-sm text-slate-500">Proveedores y órdenes de compra con recepción de mercancía.</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl">
            <h3 className="font-medium text-slate-800 mb-1">Ventas (próximamente)</h3>
            <p className="text-sm text-slate-500">Facturación electrónica SENIAT y gestión de clientes.</p>
          </div>
        </div>
      </div>
    </div>
  );
}