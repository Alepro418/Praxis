import api from '@/lib/api';
import type {
  ApiResponse,
  Brand,
  Category,
  Paginated,
  Product,
  StockMovement,
  Warehouse,
} from '@/types';

export interface ProductPayload {
  code: string;
  name: string;
  description?: string | null;
  category_id?: string | null;
  brand_id?: string | null;
  unit_type: string;
  is_service?: boolean;
  weight?: number | null;
  volume?: number | null;
  tax_percentage?: number | null;
  min_stock?: number;
  max_stock?: number | null;
  is_active?: boolean;
}

export interface AdjustStockPayload {
  product_id: string;
  warehouse_id: string;
  quantity: number;
  unit_cost?: number | null;
  lot_number?: string | null;
  expiry_date?: string | null;
}

export const inventoryApi = {
  async getProducts(params?: Record<string, unknown>): Promise<Paginated<Product>> {
    const { data } = await api.get<ApiResponse<Paginated<Product>>>('/products', { params });
    return data.data;
  },

  async getProduct(id: string): Promise<Product> {
    const { data } = await api.get<ApiResponse<Product>>(`/products/${id}`);
    return data.data;
  },

  async createProduct(payload: ProductPayload): Promise<Product> {
    const { data } = await api.post<ApiResponse<Product>>('/products', payload);
    return data.data;
  },

  async updateProduct(id: string, payload: ProductPayload): Promise<Product> {
    const { data } = await api.put<ApiResponse<Product>>(`/products/${id}`, payload);
    return data.data;
  },

  async deleteProduct(id: string): Promise<void> {
    await api.delete(`/products/${id}`);
  },

  async getCategories(): Promise<Category[]> {
    const { data } = await api.get<ApiResponse<Category[]>>('/categories');
    return data.data;
  },

  async createCategory(name: string, parentId?: string | null): Promise<Category> {
    const { data } = await api.post<ApiResponse<Category>>('/categories', { name, parent_id: parentId ?? null });
    return data.data;
  },

  async deleteCategory(id: string): Promise<void> {
    await api.delete(`/categories/${id}`);
  },

  async getBrands(): Promise<Brand[]> {
    const { data } = await api.get<ApiResponse<Brand[]>>('/brands');
    return data.data;
  },

  async createBrand(name: string): Promise<Brand> {
    const { data } = await api.post<ApiResponse<Brand>>('/brands', { name });
    return data.data;
  },

  async deleteBrand(id: string): Promise<void> {
    await api.delete(`/brands/${id}`);
  },

  async getWarehouses(): Promise<Warehouse[]> {
    const { data } = await api.get<ApiResponse<Warehouse[]>>('/warehouses');
    return data.data;
  },

  async createWarehouse(payload: { name: string; branch_id?: string | null; address?: string | null }): Promise<Warehouse> {
    const { data } = await api.post<ApiResponse<Warehouse>>('/warehouses', payload);
    return data.data;
  },

  async deleteWarehouse(id: string): Promise<void> {
    await api.delete(`/warehouses/${id}`);
  },

  async getMovements(params?: Record<string, unknown>): Promise<Paginated<StockMovement>> {
    const { data } = await api.get<ApiResponse<Paginated<StockMovement>>>('/stock/movements', { params });
    return data.data;
  },

  async adjustStock(payload: AdjustStockPayload): Promise<StockMovement> {
    const { data } = await api.post<ApiResponse<StockMovement>>('/stock/adjust', payload);
    return data.data;
  },
};