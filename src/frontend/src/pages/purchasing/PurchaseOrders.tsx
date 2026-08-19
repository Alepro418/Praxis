import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Plus, Send, Trash2, Truck } from 'lucide-react';
import { inventoryApi } from '@/api/inventory';
import { purchasingApi } from '@/api/purchasing';
import { getErrorMessage } from '@/lib/api';
import type { Branch, Paginated, Product, PurchaseOrder, Supplier, Warehouse } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Table } from '@/components/ui/Table';

interface OrderLine {
  product_id: string;
  quantity: number;
  unit_price: number;
}

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Borrador',
  SENT: 'Enviada',
  RECEIVED: 'Recibida',
  CANCELLED: 'Cancelada',
};

export function PurchaseOrders() {
  const [orders, setOrders] = useState<Paginated<PurchaseOrder>>({
    data: [],
    meta: { current_page: 1, last_page: 1, per_page: 15, total: 0 },
  });
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewing, setViewing] = useState<PurchaseOrder | null>(null);
  const [receiving, setReceiving] = useState<PurchaseOrder | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState({
    supplier_id: '',
    branch_id: '',
    warehouse_id: '',
    order_date: new Date().toISOString().slice(0, 10),
    expected_delivery_date: '',
    discount: 0,
    supplier_notes: '',
  });
  const [lines, setLines] = useState<OrderLine[]>([{ product_id: '', quantity: 1, unit_price: 0 }]);

  async function load() {
    try {
      const [orderList, supplierList, branchList, warehouseList, productList] = await Promise.all([
        purchasingApi.getPurchaseOrders({ page, per_page: 15 }),
        purchasingApi.getAllSuppliers(),
        purchasingApi.getBranches(),
        inventoryApi.getWarehouses(),
        inventoryApi.getProducts({ per_page: 100 }),
      ]);
      setOrders(orderList);
      setSuppliers(supplierList);
      setBranches(branchList);
      setWarehouses(warehouseList);
      setProducts(productList.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, [page]);

  function openCreate() {
    setForm({
      supplier_id: '',
      branch_id: branches[0]?.id ?? '',
      warehouse_id: warehouses[0]?.id ?? '',
      order_date: new Date().toISOString().slice(0, 10),
      expected_delivery_date: '',
      discount: 0,
      supplier_notes: '',
    });
    setLines([{ product_id: '', quantity: 1, unit_price: 0 }]);
    setFormError(null);
    setModalOpen(true);
  }

  function updateLine(index: number, patch: Partial<OrderLine>) {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  }

  function lineSubtotal(line: OrderLine): number {
    return line.quantity * line.unit_price;
  }

  function subtotal(): number {
    return lines.reduce((sum, line) => sum + (line.product_id ? lineSubtotal(line) : 0), 0);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await purchasingApi.createPurchaseOrder({
        supplier_id: form.supplier_id,
        branch_id: form.branch_id,
        warehouse_id: form.warehouse_id,
        order_date: form.order_date,
        expected_delivery_date: form.expected_delivery_date || null,
        discount: Number(form.discount) || 0,
        supplier_notes: form.supplier_notes || null,
        items: lines
          .filter((line) => line.product_id)
          .map((line) => ({
            product_id: line.product_id,
            quantity: line.quantity,
            unit_price: line.unit_price,
          })),
      });
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleSend(order: PurchaseOrder) {
    if (!confirm('¿Enviar la orden de compra al proveedor?')) return;
    try {
      await purchasingApi.sendPurchaseOrder(order.id);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleReceive(order: PurchaseOrder) {
    const items = (order.items ?? [])
      .filter((item) => item.quantity > item.received_quantity)
      .map((item) => ({
        purchase_order_item_id: item.id,
        received_quantity: item.quantity - item.received_quantity,
      }));
    if (items.length === 0) return;

    try {
      setSaving(true);
      await purchasingApi.receivePurchaseOrder(order.id, items);
      setReceiving(null);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const formatMoney = (value: string | number) =>
    Number(value).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div>
      <PageHeader
        title="Órdenes de Compra"
        subtitle="Gestión de órdenes hacia proveedores"
        actions={
          <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
            <Plus size={18} />
            Nueva Orden
          </button>
        }
      />

      {error && <div className="mb-4 px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{error}</div>}

      <Table headers={['Fecha', 'Proveedor', 'Almacén', 'Estado', 'Total', 'Acciones']}>
        {orders.data.length === 0 ? (
          <tr>
            <td colSpan={6} className="px-6 py-10 text-center text-slate-400">
              <Truck className="mx-auto mb-2" size={32} />
              No hay órdenes de compra
            </td>
          </tr>
        ) : (
          orders.data.map((order) => (
            <tr key={order.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-3 text-slate-600">{order.order_date}</td>
              <td className="px-6 py-3 font-medium text-slate-900">{order.supplier?.business_name ?? '-'}</td>
              <td className="px-6 py-3 text-slate-500">{order.warehouse?.name ?? '-'}</td>
              <td className="px-6 py-3">
                <span
                  className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                    order.status === 'DRAFT'
                      ? 'bg-slate-100 text-slate-600'
                      : order.status === 'SENT'
                        ? 'bg-warning-50 text-warning-700'
                        : order.status === 'RECEIVED'
                          ? 'bg-success-50 text-success-700'
                          : 'bg-danger-50 text-danger-700'
                  }`}
                >
                  {STATUS_LABELS[order.status] ?? order.status}
                </span>
              </td>
              <td className="px-6 py-3 font-medium text-slate-900">{formatMoney(order.total)}</td>
              <td className="px-6 py-3">
                <div className="flex items-center gap-1">
                  <button className="btn-ghost" onClick={() => setViewing(order)}>
                    <Eye size={16} />
                  </button>
                  {order.status === 'DRAFT' && (
                    <button className="btn-ghost text-primary-600" onClick={() => handleSend(order)}>
                      <Send size={16} />
                    </button>
                  )}
                  {order.status === 'SENT' && (
                    <button className="btn-ghost text-success-700" onClick={() => setReceiving(order)}>
                      <CheckCircle2 size={16} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))
        )}
      </Table>

      <Pagination
        currentPage={orders.meta.current_page}
        lastPage={orders.meta.last_page}
        total={orders.meta.total}
        onChange={setPage}
      />

      <Modal
        open={modalOpen}
        title="Nueva Orden de Compra"
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </button>
            <button className="btn-primary" onClick={handleCreate} disabled={saving}>
              {saving ? 'Guardando...' : 'Crear Orden'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && <div className="px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{formError}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-base">Proveedor *</label>
              <select
                className="input-base"
                value={form.supplier_id}
                onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}
                required
              >
                <option value="">Selecciona un proveedor</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.business_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-base">Almacén destino *</label>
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
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label-base">Sucursal *</label>
              <select
                className="input-base"
                value={form.branch_id}
                onChange={(e) => setForm({ ...form, branch_id: e.target.value })}
                required
              >
                <option value="">Selecciona una sucursal</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-base">Fecha de orden *</label>
              <input
                type="date"
                className="input-base"
                value={form.order_date}
                onChange={(e) => setForm({ ...form, order_date: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-base">Entrega esperada</label>
              <input
                type="date"
                className="input-base"
                value={form.expected_delivery_date}
                onChange={(e) => setForm({ ...form, expected_delivery_date: e.target.value })}
              />
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-slate-50 px-4 py-2 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Líneas de la orden</span>
              <button
                type="button"
                className="btn-ghost text-primary-600"
                onClick={() => setLines((prev) => [...prev, { product_id: '', quantity: 1, unit_price: 0 }])}
              >
                <Plus size={16} />
                Agregar
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {lines.map((line, index) => (
                <div key={index} className="grid grid-cols-[1fr_90px_120px_40px] gap-2 items-center px-4 py-2">
                  <select
                    className="input-base"
                    value={line.product_id}
                    onChange={(e) => updateLine(index, { product_id: e.target.value })}
                  >
                    <option value="">Producto...</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} ({product.code})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    className="input-base"
                    value={line.quantity}
                    onChange={(e) => updateLine(index, { quantity: Number(e.target.value) })}
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input-base"
                    placeholder="Precio"
                    value={line.unit_price || ''}
                    onChange={(e) => updateLine(index, { unit_price: Number(e.target.value) })}
                  />
                  <button
                    type="button"
                    className="btn-ghost text-danger-600"
                    onClick={() => setLines((prev) => prev.filter((_, i) => i !== index))}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-end justify-between">
            <div className="w-40">
              <label className="label-base">Descuento (Bs.)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="input-base"
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })}
              />
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-500">Subtotal</div>
              <div className="text-lg font-bold text-slate-900">{formatMoney(subtotal())}</div>
            </div>
          </div>
        </form>
      </Modal>

      <Modal open={!!viewing} title="Detalle de Orden de Compra" onClose={() => setViewing(null)}>
        {viewing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-500">Proveedor:</span>
                <span className="ml-1 font-medium">{viewing.supplier?.business_name}</span>
              </div>
              <div>
                <span className="text-slate-500">Estado:</span>
                <span className="ml-1 font-medium">{STATUS_LABELS[viewing.status] ?? viewing.status}</span>
              </div>
              <div>
                <span className="text-slate-500">Fecha:</span>
                <span className="ml-1 font-medium">{viewing.order_date}</span>
              </div>
              <div>
                <span className="text-slate-500">Almacén:</span>
                <span className="ml-1 font-medium">{viewing.warehouse?.name}</span>
              </div>
            </div>

            <Table headers={['Producto', 'Cant.', 'Recibido', 'Precio', 'Subtotal']}>
              {(viewing.items ?? []).map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-3 text-slate-700">{item.product?.name ?? '-'}</td>
                  <td className="px-6 py-3 text-slate-600">{item.quantity}</td>
                  <td className="px-6 py-3 text-slate-600">{item.received_quantity}</td>
                  <td className="px-6 py-3 text-slate-600">{formatMoney(item.unit_price)}</td>
                  <td className="px-6 py-3 font-medium text-slate-900">{formatMoney(item.subtotal)}</td>
                </tr>
              ))}
            </Table>

            <div className="grid grid-cols-3 gap-4 text-right">
              <div>
                <div className="text-sm text-slate-500">Subtotal</div>
                <div className="font-medium">{formatMoney(viewing.subtotal)}</div>
              </div>
              <div>
                <div className="text-sm text-slate-500">IVA</div>
                <div className="font-medium">{formatMoney(viewing.tax)}</div>
              </div>
              <div>
                <div className="text-sm text-slate-500">Total</div>
                <div className="font-bold text-primary-700">{formatMoney(viewing.total)}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={!!receiving}
        title="Recibir Mercancía"
        onClose={() => setReceiving(null)}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setReceiving(null)}>
              Cancelar
            </button>
            <button className="btn-primary" onClick={() => receiving && handleReceive(receiving)} disabled={saving}>
              {saving ? 'Recibiendo...' : 'Confirmar Recepción'}
            </button>
          </>
        }
      >
        {receiving && (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">
              Se registrará la entrada completa de stock para la orden de{' '}
              <span className="font-medium">{receiving.supplier?.business_name}</span>.
            </p>
            {(receiving.items ?? [])
              .filter((item) => item.quantity > item.received_quantity)
              .map((item) => (
                <div key={item.id} className="flex items-center justify-between px-4 py-3 bg-slate-50 rounded-xl">
                  <div>
                    <div className="text-sm font-medium text-slate-800">{item.product?.name}</div>
                    <div className="text-xs text-slate-500">
                      Pendiente: {item.quantity - item.received_quantity}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">+{item.quantity - item.received_quantity}</div>
                </div>
              ))}
          </div>
        )}
      </Modal>
    </div>
  );
}