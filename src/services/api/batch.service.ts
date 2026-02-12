import axiosInstance from './axios';

export interface Batch {
  batch_id: number;
  batch_number: string;
  medicine_id: number;
  expiry_date: string;
  manufacturing_date: string | null;
  supplier_id: number | null;
  quantity: number;
  cost_price: number | null;
  selling_price: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  days_until_expiry?: number;
  expiry_status?: 'EXPIRED' | 'CRITICAL' | 'WARNING' | 'OK';
  medicine?: {
    name: string;
    generic_name: string;
    category: string;
  };
}

export const batchService = {
  // Get all batches
  getAll: async () => {
    const response = await axiosInstance.get('/batches');
    return response.data;
  },

  // Get batches by medicine - FIXED: matches backend response structure
  getByMedicine: async (medicineId: number) => {
    const response = await axiosInstance.get(`/medicines/${medicineId}/batches`);
    return response.data;
  },

  // Get expiring batches
  getExpiring: async (days: number = 30) => {
    const response = await axiosInstance.get('/batches/expiring', { params: { days } });
    return response.data;
  },

  // Create batch
  create: async (data: any) => {
    const response = await axiosInstance.post('/batches', data);
    return response.data;
  },

  // Adjust stock
  adjustStock: async (id: number, quantity: number, operation: 'add' | 'remove', reason?: string) => {
    const response = await axiosInstance.patch(`/batches/${id}/stock`, {
      quantity,
      operation,
      reason,
    });
    return response.data;
  },
};
