import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { inventoryApi } from '@/api/inventory';
import { getErrorMessage } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Table } from '@/components/ui/Table';

export function Brands() {
  const [brands, setBrands] = useState<Awaited<ReturnType<typeof inventoryApi.getBrands>>>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      setBrands(await inventoryApi.getBrands());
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
      await inventoryApi.createBrand(name);
      setModalOpen(false);
      setName('');
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta marca?')) return;
    try {
      await inventoryApi.deleteBrand(id);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader
        title="Marcas"
        subtitle="Marcas del catálogo de productos"
        actions={
          <button className="btn-primary flex items-center gap-2" onClick={() => setModalOpen(true)}>
            <Plus size={18} />
            Nueva Marca
          </button>
        }
      />

      {error && <div className="mb-4 px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{error}</div>}

      <Table headers={['Nombre', 'Acciones']}>
        {brands.length === 0 ? (
          <tr>
            <td colSpan={2} className="px-6 py-10 text-center text-slate-400">
              No hay marcas registradas
            </td>
          </tr>
        ) : (
          brands.map((brand) => (
            <tr key={brand.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-3 font-medium text-slate-900">{brand.name}</td>
              <td className="px-6 py-3">
                <button className="btn-ghost text-danger-600" onClick={() => handleDelete(brand.id)}>
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))
        )}
      </Table>

      <Modal
        open={modalOpen}
        title="Nueva Marca"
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
            <input className="input-base" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
        </form>
      </Modal>
    </div>
  );
}