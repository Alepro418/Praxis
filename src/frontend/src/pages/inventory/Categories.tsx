import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { inventoryApi } from '@/api/inventory';
import { getErrorMessage } from '@/lib/api';
import { useCategories } from '@/hooks/useCategories';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Table } from '@/components/ui/Table';

export function Categories() {
  const { categories, reload } = useCategories();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await inventoryApi.createCategory(name, parentId || null);
      setModalOpen(false);
      setName('');
      setParentId('');
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category: Category) {
    if (!confirm(`¿Eliminar la categoría "${category.name}"?`)) return;
    try {
      await inventoryApi.deleteCategory(category.id);
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader
        title="Categorías"
        subtitle="Organización del catálogo"
        actions={
          <button className="btn-primary flex items-center gap-2" onClick={() => setModalOpen(true)}>
            <Plus size={18} />
            Nueva Categoría
          </button>
        }
      />

      {error && <div className="mb-4 px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{error}</div>}

      <Table headers={['Nombre', 'Categoría padre', 'Acciones']}>
        {categories.length === 0 ? (
          <tr>
            <td colSpan={3} className="px-6 py-10 text-center text-slate-400">
              No hay categorías registradas
            </td>
          </tr>
        ) : (
          categories.map((category) => (
            <tr key={category.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-3 font-medium text-slate-900">{category.name}</td>
              <td className="px-6 py-3 text-slate-500">{category.parent?.name ?? '-'}</td>
              <td className="px-6 py-3">
                <button className="btn-ghost text-danger-600" onClick={() => handleDelete(category)}>
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))
        )}
      </Table>

      <Modal
        open={modalOpen}
        title="Nueva Categoría"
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
          <div>
            <label className="label-base">Categoría padre</label>
            <select className="input-base" value={parentId} onChange={(e) => setParentId(e.target.value)}>
              <option value="">Sin padre</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
}