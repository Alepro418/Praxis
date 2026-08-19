import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { inventoryApi } from '@/api/inventory';
import { purchasingApi } from '@/api/purchasing';
import { getErrorMessage } from '@/lib/api';
import type { Branch, Warehouse } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Table } from '@/components/ui/Table';

export function Warehouses() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', branch_id: '', address: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const [warehouseList, branchList] = await Promise.all([inventoryApi.getWarehouses(), purchasingApi.getBranches()]);
      setWarehouses(warehouseList);
      setBranches(branchList);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await inventoryApi.createWarehouse({
        name: form.name,
        branch_id: form.branch_id || null,
        address: form.address || null,
      });
      setModalOpen(false);
      setForm({ name: '', branch_id: '', address: '' });
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este almacén?')) return;
    try {
      await inventoryApi.deleteWarehouse(id);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader
        title="Almacenes"
        subtitle="Ubicaciones físicas de inventario"
        actions={
          <button className="btn-primary flex items-center gap-2" onClick={() => setModalOpen(true)}>
            <Plus size={18} />
            Nuevo Almacén
          </button>
        }
      />

      {error && <div className="mb-4 px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{error}</div>}

      <Table headers={['Nombre', 'Sucursal', 'Dirección', 'Acciones']}>
        {warehouses.length === 0 ? (
          <tr>
            <td colSpan={4} className="px-6 py-10 text-center text-slate-400">
              No hay almacenes registrados
            </td>
          </tr>
        ) : (
          warehouses.map((warehouse) => (
            <tr key={warehouse.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-3 font-medium text-slate-900">{warehouse.name}</td>
              <td className="px-6 py-3 text-slate-500">{warehouse.branch?.name ?? '-'}</td>
              <td className="px-6 py-3 text-slate-500">{warehouse.address ?? '-'}</td>
              <td className="px-6 py-3">
                <button className="btn-ghost text-danger-600" onClick={() => handleDelete(warehouse.id)}>
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))
        )}
      </Table>

      <Modal
        open={modalOpen}
        title="Nuevo Almacén"
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </button>
            <button className="btn-primary" onClick={handleCreate} disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {error && <div className="px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{error}</div>}
          <div>
            <label className="label-base">Nombre *</label>
            <input
              className="input-base"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label-base">Sucursal</label>
            <select
              className="input-base"
              value={form.branch_id}
              onChange={(e) => setForm({ ...form, branch_id: e.target.value })}
            >
              <option value="">Sin sucursal</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-base">Dirección</label>
            <textarea
              className="input-base min-h-[80px]"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}