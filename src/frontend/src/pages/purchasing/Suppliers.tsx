import { useEffect, useState } from 'react';
import { Plus, Pencil, Search, Trash2, Truck } from 'lucide-react';
import { purchasingApi, SupplierPayload } from '@/api/purchasing';
import { getErrorMessage } from '@/lib/api';
import type { Paginated, Supplier } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Table } from '@/components/ui/Table';

const EMPTY_FORM: SupplierPayload = {
  rif: '',
  business_name: '',
  contact_name: '',
  phone: '',
  email: '',
  address: '',
  payment_terms_days: 30,
  withholding_islr_rate: null,
  withholding_iva_rate: null,
  is_active: true,
  portal_enabled: false,
  portal_username: '',
};

export function Suppliers() {
  const [suppliers, setSuppliers] = useState<Paginated<Supplier>>({
    data: [],
    meta: { current_page: 1, last_page: 1, per_page: 15, total: 0 },
  });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState<SupplierPayload>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setSuppliers(await purchasingApi.getSuppliers({ search: search || undefined, page, per_page: 15 }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [page]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(supplier: Supplier) {
    setEditing(supplier);
    setForm({
      rif: supplier.rif,
      business_name: supplier.business_name,
      contact_name: supplier.contact_name ?? '',
      phone: supplier.phone ?? '',
      email: supplier.email ?? '',
      address: supplier.address ?? '',
      payment_terms_days: supplier.payment_terms_days,
      withholding_islr_rate: supplier.withholding_islr_rate !== null ? Number(supplier.withholding_islr_rate) : null,
      withholding_iva_rate: supplier.withholding_iva_rate !== null ? Number(supplier.withholding_iva_rate) : null,
      is_active: supplier.is_active,
      portal_enabled: supplier.portal_enabled,
      portal_username: supplier.portal_username ?? '',
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleDelete(supplier: Supplier) {
    if (!confirm(`¿Eliminar el proveedor "${supplier.business_name}"?`)) return;
    try {
      await purchasingApi.deleteSupplier(supplier.id);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const payload: SupplierPayload = {
        ...form,
        withholding_islr_rate: form.withholding_islr_rate ?? null,
        withholding_iva_rate: form.withholding_iva_rate ?? null,
      };
      if (editing) {
        await purchasingApi.updateSupplier(editing.id, payload);
      } else {
        await purchasingApi.createSupplier(payload);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Proveedores"
        subtitle="Directorio de proveedores"
        actions={
          <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
            <Plus size={18} />
            Nuevo Proveedor
          </button>
        }
      />

      <div className="mb-4 relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Buscar por razón social, RIF..."
          className="input-base pl-10"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          onKeyDown={(e) => e.key === 'Enter' && load()}
        />
      </div>

      {error && <div className="mb-4 px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{error}</div>}

      <Table headers={['RIF', 'Razón Social', 'Contacto', 'Teléfono', 'Crédito', 'Estado', 'Acciones']}>
        {suppliers.data.length === 0 ? (
          <tr>
            <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
              <Truck className="mx-auto mb-2" size={32} />
              {loading ? 'Cargando...' : 'No hay proveedores registrados'}
            </td>
          </tr>
        ) : (
          suppliers.data.map((supplier) => (
            <tr key={supplier.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-3 font-medium text-slate-900">{supplier.rif}</td>
              <td className="px-6 py-3 text-slate-700">{supplier.business_name}</td>
              <td className="px-6 py-3 text-slate-500">{supplier.contact_name ?? '-'}</td>
              <td className="px-6 py-3 text-slate-500">{supplier.phone ?? '-'}</td>
              <td className="px-6 py-3 text-slate-600">{supplier.payment_terms_days} días</td>
              <td className="px-6 py-3">
                <span
                  className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                    supplier.is_active ? 'bg-success-50 text-success-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {supplier.is_active ? 'Activo' : 'Inactivo'}
                </span>
              </td>
              <td className="px-6 py-3">
                <div className="flex items-center gap-1">
                  <button className="btn-ghost" onClick={() => openEdit(supplier)}>
                    <Pencil size={16} />
                  </button>
                  <button className="btn-ghost text-danger-600" onClick={() => handleDelete(supplier)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))
        )}
      </Table>

      <Pagination
        currentPage={suppliers.meta.current_page}
        lastPage={suppliers.meta.last_page}
        total={suppliers.meta.total}
        onChange={setPage}
      />

      <Modal
        open={modalOpen}
        title={editing ? 'Editar Proveedor' : 'Nuevo Proveedor'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </button>
            <button className="btn-primary" onClick={handleSubmit} disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <div className="px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{formError}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-base">RIF *</label>
              <input
                className="input-base"
                placeholder="J-12345678-9"
                value={form.rif}
                onChange={(e) => setForm({ ...form, rif: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-base">Días de crédito</label>
              <input
                type="number"
                min="0"
                className="input-base"
                value={form.payment_terms_days}
                onChange={(e) => setForm({ ...form, payment_terms_days: Number(e.target.value) })}
              />
            </div>
          </div>

          <div>
            <label className="label-base">Razón Social *</label>
            <input
              className="input-base"
              value={form.business_name}
              onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-base">Persona de contacto</label>
              <input
                className="input-base"
                value={form.contact_name ?? ''}
                onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
              />
            </div>
            <div>
              <label className="label-base">Teléfono</label>
              <input
                className="input-base"
                value={form.phone ?? ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-base">Email</label>
              <input
                type="email"
                className="input-base"
                value={form.email ?? ''}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="label-base">Usuario portal B2B</label>
              <input
                className="input-base"
                value={form.portal_username ?? ''}
                onChange={(e) => setForm({ ...form, portal_username: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="label-base">Dirección</label>
            <textarea
              className="input-base min-h-[70px]"
              value={form.address ?? ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-base">Retención ISLR (%)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                className="input-base"
                value={form.withholding_islr_rate ?? ''}
                onChange={(e) =>
                  setForm({ ...form, withholding_islr_rate: e.target.value === '' ? null : Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="label-base">Retención IVA (%)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                className="input-base"
                value={form.withholding_iva_rate ?? ''}
                onChange={(e) =>
                  setForm({ ...form, withholding_iva_rate: e.target.value === '' ? null : Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-primary-600"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              Activo
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-primary-600"
                checked={form.portal_enabled}
                onChange={(e) => setForm({ ...form, portal_enabled: e.target.checked })}
              />
              Habilitar portal B2B
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
}