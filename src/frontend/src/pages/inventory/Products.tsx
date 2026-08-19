import { useEffect, useState } from 'react';
import { Plus, Pencil, Search, Trash2, Package } from 'lucide-react';
import { inventoryApi, ProductPayload } from '@/api/inventory';
import { getErrorMessage } from '@/lib/api';
import type { Brand, Category, Paginated, Product, Warehouse } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { Table } from '@/components/ui/Table';

const EMPTY_FORM: ProductPayload = {
  code: '',
  name: '',
  description: '',
  category_id: null,
  brand_id: null,
  unit_type: 'Unidad',
  is_service: false,
  weight: null,
  volume: null,
  tax_percentage: 16,
  min_stock: 0,
  max_stock: null,
  is_active: true,
};

const UNIT_TYPES = ['Unidad', 'Kg', 'Litro', 'Metro', 'Caja'];

export function Products() {
  const [products, setProducts] = useState<Paginated<Product>>({ data: [], meta: { current_page: 1, last_page: 1, per_page: 15, total: 0 } });
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductPayload>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function loadProducts() {
    setLoading(true);
    setError(null);
    try {
      const result = await inventoryApi.getProducts({ search: search || undefined, page, per_page: 15 });
      setProducts(result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
    inventoryApi.getCategories().then(setCategories).catch(() => undefined);
    inventoryApi.getBrands().then(setBrands).catch(() => undefined);
  }, [page]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(product: Product) {
    setEditing(product);
    setForm({
      code: product.code,
      name: product.name,
      description: product.description ?? '',
      category_id: product.category_id,
      brand_id: product.brand_id,
      unit_type: product.unit_type,
      is_service: product.is_service,
      weight: product.weight !== null ? Number(product.weight) : null,
      volume: product.volume !== null ? Number(product.volume) : null,
      tax_percentage: Number(product.tax_percentage),
      min_stock: product.min_stock,
      max_stock: product.max_stock,
      is_active: product.is_active,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleDelete(product: Product) {
    if (!confirm(`¿Eliminar el producto "${product.name}"?`)) return;
    try {
      await inventoryApi.deleteProduct(product.id);
      loadProducts();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const payload: ProductPayload = {
        ...form,
        weight: form.weight ?? null,
        volume: form.volume ?? null,
        max_stock: form.max_stock ?? null,
      };
      if (editing) {
        await inventoryApi.updateProduct(editing.id, payload);
      } else {
        await inventoryApi.createProduct(payload);
      }
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Productos"
        subtitle="Catálogo de productos y servicios"
        actions={
          <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
            <Plus size={18} />
            Nuevo Producto
          </button>
        }
      />

      <div className="mb-4 relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Buscar por nombre, código..."
          className="input-base pl-10"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          onKeyDown={(e) => e.key === 'Enter' && loadProducts()}
        />
      </div>

      {error && <div className="mb-4 px-4 py-3 rounded-lg bg-danger-50 text-danger-700 text-sm">{error}</div>}

      <Table headers={['Código', 'Nombre', 'Categoría', 'Marca', 'Stock', 'Precio base IVA', 'Estado', 'Acciones']}>
        {products.data.length === 0 ? (
          <tr>
            <td colSpan={8} className="px-6 py-10 text-center text-slate-400">
              <Package className="mx-auto mb-2" size={32} />
              {loading ? 'Cargando...' : 'No hay productos registrados'}
            </td>
          </tr>
        ) : (
          products.data.map((product) => (
            <tr key={product.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-3 font-medium text-slate-900">{product.code}</td>
              <td className="px-6 py-3 text-slate-700">{product.name}</td>
              <td className="px-6 py-3 text-slate-500">{product.category?.name ?? '-'}</td>
              <td className="px-6 py-3 text-slate-500">{product.brand?.name ?? '-'}</td>
              <td className="px-6 py-3">
                {product.is_service ? (
                  <span className="text-slate-400">Servicio</span>
                ) : (
                  <span className={`font-medium ${(product.stock ?? 0) <= product.min_stock ? 'text-warning-600' : 'text-slate-700'}`}>
                    {product.stock ?? 0}
                  </span>
                )}
              </td>
              <td className="px-6 py-3 text-slate-600">{Number(product.tax_percentage).toFixed(2)}%</td>
              <td className="px-6 py-3">
                <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${product.is_active ? 'bg-success-50 text-success-700' : 'bg-slate-100 text-slate-500'}`}>
                  {product.is_active ? 'Activo' : 'Inactivo'}
                </span>
              </td>
              <td className="px-6 py-3">
                <div className="flex items-center gap-1">
                  <button className="btn-ghost" onClick={() => openEdit(product)}>
                    <Pencil size={16} />
                  </button>
                  <button className="btn-ghost text-danger-600" onClick={() => handleDelete(product)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))
        )}
      </Table>

      <Pagination
        currentPage={products.meta.current_page}
        lastPage={products.meta.last_page}
        total={products.meta.total}
        onChange={setPage}
      />

      <Modal
        open={modalOpen}
        title={editing ? 'Editar Producto' : 'Nuevo Producto'}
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
              <label className="label-base">Código / SKU *</label>
              <input
                className="input-base"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-base">Unidad *</label>
              <select
                className="input-base"
                value={form.unit_type}
                onChange={(e) => setForm({ ...form, unit_type: e.target.value })}
              >
                {UNIT_TYPES.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
          </div>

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
            <label className="label-base">Descripción</label>
            <textarea
              className="input-base min-h-[80px]"
              value={form.description ?? ''}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-base">Categoría</label>
              <select
                className="input-base"
                value={form.category_id ?? ''}
                onChange={(e) => setForm({ ...form, category_id: e.target.value || null })}
              >
                <option value="">Sin categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-base">Marca</label>
              <select
                className="input-base"
                value={form.brand_id ?? ''}
                onChange={(e) => setForm({ ...form, brand_id: e.target.value || null })}
              >
                <option value="">Sin marca</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label-base">IVA %</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-base"
                value={form.tax_percentage ?? ''}
                onChange={(e) => setForm({ ...form, tax_percentage: e.target.value === '' ? null : Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label-base">Stock mín.</label>
              <input
                type="number"
                min="0"
                className="input-base"
                value={form.min_stock ?? 0}
                onChange={(e) => setForm({ ...form, min_stock: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label-base">Stock máx.</label>
              <input
                type="number"
                min="0"
                className="input-base"
                value={form.max_stock ?? ''}
                onChange={(e) => setForm({ ...form, max_stock: e.target.value === '' ? null : Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-primary-600"
                checked={form.is_service}
                onChange={(e) => setForm({ ...form, is_service: e.target.checked })}
              />
              Es servicio
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-primary-600"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              Activo
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
}