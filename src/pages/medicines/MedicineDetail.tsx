import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Spinner from '../../components/common/Spinner';
import Modal from '../../components/common/Modal';
import MedicineForm from '../../components/forms/MedicineForm';
import { medicineService, Medicine } from '../../services/api/medicine.service';
import { batchService, Batch } from '../../services/api/batch.service';

const MedicineDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [medicine, setMedicine] = useState<Medicine | null>(null);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchMedicineDetails();
    }
  }, [id]);

  const fetchMedicineDetails = async () => {
    try {
      setLoading(true);
      const medicineRes = await medicineService.getById(Number(id));
      if (medicineRes.success) {
        setMedicine(medicineRes.data);
      }

      const batchesRes = await batchService.getByMedicine(Number(id));
      if (batchesRes.success) {
        setBatches(batchesRes.data?.batches || []);
      }
    } catch (error) {
      console.error('Failed to fetch medicine details:', error);
      toast.error('Failed to load medicine details');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (data: any) => {
    try {
      const response = await medicineService.update(Number(id), data);
      if (response.success) {
        toast.success('Medicine updated successfully');
        setEditModalOpen(false);
        fetchMedicineDetails();
      }
    } catch (error) {
      console.error('Failed to update medicine:', error);
      toast.error('Failed to update medicine');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await medicineService.delete(Number(id));
      if (response.success) {
        toast.success('Medicine deleted successfully');
        navigate('/medicines');
      }
    } catch (error) {
      console.error('Failed to delete medicine:', error);
      toast.error('Failed to delete medicine');
    }
  };

  const getExpiryStatusBadge = (days: number) => {
    if (days < 0) return <Badge variant="danger">Expired</Badge>;
    if (days <= 30) return <Badge variant="danger">Critical</Badge>;
    if (days <= 90) return <Badge variant="warning">Warning</Badge>;
    return <Badge variant="success">Good</Badge>;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!medicine) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold text-gray-900">Medicine not found</h2>
        <Link to="/medicines" className="mt-4 inline-block">
          <Button variant="primary">Back to Medicines</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/medicines">
            <Button variant="secondary" size="sm" icon={<ArrowLeftIcon className="w-4 h-4" />}>
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{medicine.name}</h1>
            <p className="text-sm text-gray-500">{medicine.generic_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            icon={<PencilIcon className="w-4 h-4" />}
            onClick={() => setEditModalOpen(true)}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            icon={<TrashIcon className="w-4 h-4" />}
            onClick={() => setDeleteModalOpen(true)}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Medicine Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Basic Info */}
        <Card className="lg:col-span-2">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Medicine Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Brand</p>
              <p className="text-sm font-medium text-gray-900">{medicine.brand || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Category</p>
              <p className="text-sm font-medium text-gray-900">{medicine.category || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Form</p>
              <p className="text-sm font-medium text-gray-900">{medicine.form || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Strength</p>
              <p className="text-sm font-medium text-gray-900">
                {medicine.strength ? `${medicine.strength} ${medicine.unit || ''}` : '-'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Barcode</p>
              <p className="text-sm font-medium text-gray-900">{medicine.barcode || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Reorder Level</p>
              <p className="text-sm font-medium text-gray-900">{medicine.reorder_level} units</p>
            </div>
          </div>
        </Card>

        {/* Stock Info */}
        <Card>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Stock Status</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-500">Total Stock</p>
              <p className={`text-2xl font-semibold ${medicine.is_low_stock ? 'text-red-600' : 'text-gray-900'}`}>
                {medicine.total_stock || 0} units
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Status</p>
              {medicine.is_low_stock ? (
                <Badge variant="danger">Low Stock</Badge>
              ) : (
                <Badge variant="success">In Stock</Badge>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Batches */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Batches</h3>
          <Link to="/inventory/batches">
            <Button variant="secondary" size="sm">
              View All Batches
            </Button>
          </Link>
        </div>

        {batches.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No batches found for this medicine.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Batch #</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expiry Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Selling Price</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {batches.map((batch) => (
                  <tr key={batch.batch_id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {batch.batch_number}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {batch.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(batch.expiry_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getExpiryStatusBadge(batch.days_until_expiry || 0)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ETB {batch.selling_price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Medicine"
        size="lg"
      >
        <MedicineForm
          initialData={medicine}
          onSubmit={handleUpdate}
          onCancel={() => setEditModalOpen(false)}
        />
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Medicine"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        }
      >
        <p className="text-sm text-gray-600">
          Are you sure you want to delete <span className="font-medium text-gray-900">{medicine.name}</span>?
          This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default MedicineDetail;
