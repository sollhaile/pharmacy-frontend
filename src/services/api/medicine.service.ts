import axiosInstance from './axios';

export interface Medicine {
  medicine_id: number;
  name: string;
  generic_name: string | null;
  brand: string | null;
  category: string | null;
  form: string | null;
  strength: string | null;
  unit: string | null;
  barcode: string | null;
  reorder_level: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  total_stock?: number;
  is_low_stock?: boolean;
}

export interface MedicineFormData {
  name: string;
  generic_name?: string;
  brand?: string;
  category?: string;
  form?: string;
  strength?: string;
  unit?: string;
  barcode?: string;
  reorder_level: number;
}

export const medicineService = {
  // Get all medicines
  getAll: async (params?: { search?: string; category?: string }) => {
    const response = await axiosInstance.get('/medicines', { params });
    return response.data;
  },

  // Get single medicine
  getById: async (id: number) => {
    const response = await axiosInstance.get(`/medicines/${id}`);
    return response.data;
  },

  // Create medicine
  create: async (data: MedicineFormData) => {
    const response = await axiosInstance.post('/medicines', data);
    return response.data;
  },

  // Update medicine
  update: async (id: number, data: Partial<MedicineFormData>) => {
    const response = await axiosInstance.put(`/medicines/${id}`, data);
    return response.data;
  },

  // Delete medicine
  delete: async (id: number) => {
    const response = await axiosInstance.delete(`/medicines/${id}`);
    return response.data;
  },

  // Get categories
  getCategories: async () => {
    const response = await axiosInstance.get('/medicines/categories');
    return response.data;
  },

  // Get low stock
  getLowStock: async () => {
    const response = await axiosInstance.get('/medicines/low-stock');
    return response.data;
  },
};
