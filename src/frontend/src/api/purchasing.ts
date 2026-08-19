import api from '@/lib/api';
import type { ApiResponse, Branch, Paginated, PurchaseOrder, Supplier } from '@/types';

export interface SupplierPayload {
  rif: string;
  business_name: string;
  contact_name?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  payment_terms_days?: number;
  withholding_islr_rate?: number | null;
  withholding_iva_rate?: number | null;
  is_active?: boolean;
  portal_enabled?: boolean;
  portal_username?: string | null;
}

export interface PurchaseOrderItemPayload {
  product_id: string;
  quantity: number;
  unit_price: number;
}

export interface PurchaseOrderPayload {
  supplier_id: string;
  branch_id: string;
  warehouse_id: string;
  order_date: string;
  expected_delivery_date?: string | null;
  discount?: number;
  supplier_notes?: string | null;
  items: PurchaseOrderItemPayload[];
}

export interface ReceiveItemPayload {
  purchase_order_item_id: string;
  received_quantity: number;
  lot_number?: string | null;
}

export const purchasingApi = {
  async getSuppliers(params?: Record<string, unknown>): Promise<Paginated<Supplier>> {
    const { data } = await api.get<ApiResponse<Paginated<Supplier>>>('/suppliers', { params });
    return data.data;
  },

  async getAllSuppliers(): Promise<Supplier[]> {
    const { data } = await api.get<ApiResponse<Supplier[]>>('/suppliers/all');
    return data.data;
  },

  async getSupplier(id: string): Promise<Supplier> {
    const { data } = await api.get<ApiResponse<Supplier>>(`/suppliers/${id}`);
    return data.data;
  },

  async createSupplier(payload: SupplierPayload): Promise<Supplier> {
    const { data } = await api.post<ApiResponse<Supplier>>('/suppliers', payload);
    return data.data;
  },

  async updateSupplier(id: string, payload: SupplierPayload): Promise<Supplier> {
    const { data } = await api.put<ApiResponse<Supplier>>(`/suppliers/${id}`, payload);
    return data.data;
  },

  async deleteSupplier(id: string): Promise<void> {
    await api.delete(`/suppliers/${id}`);
  },

  async getPurchaseOrders(params?: Record<string, unknown>): Promise<Paginated<PurchaseOrder>> {
    const { data } = await api.get<ApiResponse<Paginated<PurchaseOrder>>>('/purchase-orders', { params });
    return data.data;
  },

  async getPurchaseOrder(id: string): Promise<PurchaseOrder> {
    const { data } = await api.get<ApiResponse<PurchaseOrder>>(`/purchase-orders/${id}`);
    return data.data;
  },

  async createPurchaseOrder(payload: PurchaseOrderPayload): Promise<PurchaseOrder> {
    const { data } = await api.post<ApiResponse<PurchaseOrder>>('/purchase-orders', payload);
    return data.data;
  },

  async sendPurchaseOrder(id: string): Promise<PurchaseOrder> {
    const { data } = await api.put<ApiResponse<PurchaseOrder>>(`/purchase-orders/${id}/send`);
    return data.data;
  },

  async receivePurchaseOrder(id: string, items: ReceiveItemPayload[]): Promise<PurchaseOrder> {
    const { data } = await api.put<ApiResponse<PurchaseOrder>>(`/purchase-orders/${id}/receive`, { items });
    return data.data;
  },

  async getBranches(): Promise<Branch[]> {
    const { data } = await api.get<ApiResponse<Branch[]>>('/branches');
    return data.data;
  },
};