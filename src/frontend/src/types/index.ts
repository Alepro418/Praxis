export interface User {
  id: string;
  company_id: string;
  branch_id: string | null;
  name: string;
  email: string;
  is_active: boolean;
  roles: string[];
  last_login_at: string | null;
  created_at: string | null;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Company {
  id: string;
  legal_name: string;
  trade_name: string | null;
  rif: string;
  tax_regime: string;
  address: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  seniat_control_number: string | null;
  logo_url: string | null;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string | null;
}

export interface Category {
  id: string;
  name: string;
  parent_id: string | null;
  parent?: Category | null;
}

export interface Brand {
  id: string;
  name: string;
}

export interface Warehouse {
  id: string;
  branch_id: string | null;
  name: string;
  address: string | null;
  branch?: { id: string; name: string } | null;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  description: string | null;
  category_id: string | null;
  brand_id: string | null;
  unit_type: string;
  is_service: boolean;
  weight: string | null;
  volume: string | null;
  tax_percentage: string;
  min_stock: number;
  max_stock: number | null;
  is_active: boolean;
  stock: number | null;
  category?: Category | null;
  brand?: Brand | null;
}

export interface StockMovement {
  id: string;
  product_id: string;
  warehouse_id: string;
  document_type: string;
  document_id: string;
  movement_type: 'IN' | 'OUT';
  quantity: number;
  unit_cost: string;
  lot_number: string | null;
  expiry_date: string | null;
  product?: { id: string; name: string; code: string } | null;
  warehouse?: { id: string; name: string } | null;
  created_at: string;
}

export interface Supplier {
  id: string;
  rif: string;
  business_name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  payment_terms_days: number;
  withholding_islr_rate: string | null;
  withholding_iva_rate: string | null;
  is_active: boolean;
  portal_enabled: boolean;
  portal_username: string | null;
}

export interface PurchaseOrderItem {
  id: string;
  purchase_order_id: string;
  product_id: string;
  quantity: number;
  received_quantity: number;
  unit_price: string;
  subtotal: string;
  product?: { id: string; code: string; name: string } | null;
}

export interface PurchaseOrder {
  id: string;
  supplier_id: string;
  branch_id: string;
  warehouse_id: string;
  order_date: string;
  expected_delivery_date: string | null;
  status: 'DRAFT' | 'SENT' | 'RECEIVED' | 'CANCELLED';
  subtotal: string;
  discount: string;
  tax: string;
  total: string;
  supplier_status: string;
  supplier_confirmed_at: string | null;
  supplier_notes: string | null;
  supplier?: Supplier | null;
  branch?: { id: string; name: string } | null;
  warehouse?: { id: string; name: string } | null;
  items?: PurchaseOrderItem[];
  created_at: string;
}

export interface Paginated<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: Record<string, string[]>;
}