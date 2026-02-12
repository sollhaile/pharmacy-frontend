import axiosInstance from './axios';
import { ApiResponse } from '../../types/api.types';
import { Supplier, SupplierFormData } from '../../types/supplier.types';

export const supplierService = {
  // Get all suppliers
  getAll: async (): Promise<ApiResponse<Supplier[]>> => {
    const response = await axiosInstance.get('/suppliers');
    return response.data;
  },

  // Create supplier
  create: async (data: SupplierFormData): Promise<ApiResponse<Supplier>> => {
    const response = await axiosInstance.post('/suppliers', data);
    return response.data;
  },

  // Update supplier
  update: async (id: number, data: Partial<SupplierFormData>): Promise<ApiResponse<Supplier>> => {
    const response = await axiosInstance.put(`/suppliers/${id}`, data);
    return response.data;
  },

  // Delete supplier (soft delete)
  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await axiosInstance.delete(`/suppliers/${id}`);
    return response.data;
  },
};