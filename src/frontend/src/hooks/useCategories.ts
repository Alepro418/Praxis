import { useEffect, useState } from 'react';
import { inventoryApi } from '@/api/inventory';
import type { Category } from '@/types';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setCategories(await inventoryApi.getCategories());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando categorías');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return { categories, loading, error, reload: load };
}