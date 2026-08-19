import api from '@/lib/api';
import type { ApiResponse, Company, LoginResponse, User } from '@/types';

export interface RegisterPayload {
  company: {
    legal_name: string;
    trade_name?: string;
    rif: string;
    tax_regime: string;
    address: string;
    phone?: string;
    email?: string;
  };
  user: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  };
}

export const authApi = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', { email, password });
    return data.data;
  },

  async register(payload: RegisterPayload): Promise<LoginResponse> {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/register', payload);
    return data.data;
  },

  async me(): Promise<User> {
    const { data } = await api.get<ApiResponse<User>>('/auth/me');
    return data.data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },

  async getCompany(): Promise<Company> {
    const { data } = await api.get<ApiResponse<Company>>('/companies/current');
    return data.data;
  },
};