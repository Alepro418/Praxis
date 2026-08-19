import { useEffect, useState } from 'react';
import { Minus, Plus, SlidersHorizontal } from 'lucide-react';
import { inventoryApi } from '@/api/inventory';
import { getErrorMessage } from '@/lib/api';
import type { Paginated, Product, StockMovement, Warehouse } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Table } from '@/components/ui/Table';

export function StockMovements() {
  const [movements, setMovements] = useState<Paginated<StockMovement>>({
    data: [],
    meta: { current_page: 1, last_page: 1, per_page: 20, total: 0 },
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [page, setPage] = useState(1);
  const [productFilter, setProductFilter] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ product_id: '', warehouse_id: '', quantity: '', lot_number: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function load() {
    try {
      const [movementList, productList, warehouseList] = await Promise.all([
        inventoryApi.getMovements({ page, per_page: 20, product_id: productFilter || undefined }),
        inventoryApi.getProducts({ per_page: 100 }),
        inventoryApi.getWarehouses(),
      ]);
      setMovements(movementList);
      setProducts(productList.data);
      setWarehouses(warehouseList);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, [page, productFilter]);

  async function handleAdjust(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await inventoryApi.adjustStock({
        product_id: form.product_id,
        warehouse_id: form.warehouse_id,
        quantity: Number(form.quantity),
        lot_number: form.lot_number || null,
      });
      setModalOpen(false);
      setForm({ product_id: '', warehouse_id: '', quantity: '', lot_number: '' });
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const hasProducts = products.length > 0;
  const hasWarehouses = warehouses.length > 0;

  return (
    <div>
      <PageHeader
        title="Movimientos de Stock"
        subtitle="Trazabilidad de entradas y salidas de inventario"
        actions={
          <button className="btn-primary flex items-center gap-2" onClick={() => setModalOpen(true)}>
            <SlidersHorizontal size={18} />
            Ajustar Stock
          </button>
        }
      />

      {error && <div className="mb-4 px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{error}</div>}

      <div className="mb-4 max-w-xs">
        <select
          className="input-base"
          value={productFilter}
          onChange={(e) => {
            setProductFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Todos los productos</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>
      </div>

      <Table headers={['Producto', 'Almacén', 'Tipo', 'Movimiento', 'Cantidad', 'Costo unit.', 'Fecha']}>
        {movements.data.length === 0 ? (
          <tr>
            <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
              No hay movimientos registrados
            </td>
          </tr>
        ) : (
          movements.data.map((movement) => (
            <tr key={movement.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-3">
                <div className="font-medium text-slate-900">{movement.product?.name}</div>
                <div className="text-xs text-slate-400">{movement.product?.code}</div>
              </td>
              <td className="px-6 py-3 text-slate-500">{movement.warehouse?.name ?? '-'}</td>
              <td className="px-6 py-3">
                <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                  {movement.document_type}
                </span>
              </td>
              <td className="px-6 py-3">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                    movement.movement_type === 'IN' ? 'bg-success-50 text-success-700' : 'bg-danger-50 text-danger-700'
                  }`}
                >
                  {movement.movement_type === 'IN' ? <Plus size={12} /> : <Minus size={12} />}
                  {movement.movement_type}
                </span>
              </td>
              <td className="px-6 py-3 font-medium text-slate-900">{movement.quantity}</td>
              <td className="px-6 py-3 text-slate-600">{Number(movement.unit_cost).toFixed(2)}</td>
              <td className="px-6 py-3 text-slate-500">{new Date(movement.created_at).toLocaleString('es-VE')}</td>
            </tr>
          ))
        )}
      </Table>

      <Pagination
        currentPage={movements.meta.current_page}
        lastPage={movements.meta.last_page}
        total={movements.meta.total}
        onChange={setPage}
      />

      <Modal
        open={modalOpen}
        title="Ajuste de Inventario"
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </button>
            <button className="btn-primary" onClick={handleAdjust} disabled={saving}>
              {saving ? 'Registrando...' : 'Registrar Ajuste'}
            </button>
          </>
        }
      >
        <form onSubmit={handleAdjust} className="space-y-4">
          {formError && <div className="px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{formError}</div>}
          <div>
            <label className="label-base">Producto *</label>
            <select
              className="input-base"
              value={form.product_id}
              onChange={(e) => setForm({ ...form, product_id: e.target.value })}
              required
            >
              <option value="">Selecciona un producto</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} ({product.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-base">Almacén *</label>
            <select
              className="input-base"
              value={form.warehouse_id}
              onChange={(e) => setForm({ ...form, warehouse_id: e.target.value })}
              required
            >
              <option value="">Selecciona un almacén</option>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-base">
              Cantidad * <span className="text-slate-400 font-normal">(positiva = entrada, negativa = salida)</span>
            </label>
            <input
              type="number"
              className="input-base"
              placeholder="-10 o +50"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-base">Número de lote</label>
            <input
              className="input-base"
              value={form.lot_number}
              onChange={(e) => setForm({ ...form, lot_number: e.target.value })}
            />
          </div>

          {!hasProducts || !hasWarehouses ? (
            <div className="px-4 py-3 rounded-lg bg-warning-50 text-warning-700 text-sm">
              {!hasProducts ? 'Crea productos antes de ajustar stock.' : 'Crea almacenes antes de ajustar stock.'}
            </div>
          ) : null}
        </form>
      </Modal>
    </div>
  );
}