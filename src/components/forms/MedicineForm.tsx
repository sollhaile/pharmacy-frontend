import React from 'react';
import { useForm } from 'react-hook-form';
import Input from '../common/Input';
import Button from '../common/Button';
import { Medicine, MedicineFormData } from '../../services/api/medicine.service';

interface MedicineFormProps {
  initialData?: Medicine;
  onSubmit: (data: MedicineFormData) => Promise<void>;
  onCancel: () => void;
}

const MedicineForm: React.FC<MedicineFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<MedicineFormData>({
    defaultValues: {
      name: initialData?.name || '',
      generic_name: initialData?.generic_name || '',
      brand: initialData?.brand || '',
      category: initialData?.category || '',
      form: initialData?.form || '',
      strength: initialData?.strength || '',
      unit: initialData?.unit || '',
      barcode: initialData?.barcode || '',
      reorder_level: initialData?.reorder_level || 10,
    },
  });

  const categories = [
    'Analgesic', 'Antibiotic', 'Anti-diabetic', 'Cardiovascular',
    'Respiratory', 'Gastrointestinal', 'Dermatological',
    'Vitamins', 'Antiseptic', 'Other'
  ];

  const forms = [
    'Tablet', 'Capsule', 'Syrup', 'Injection', 
    'Ointment', 'Inhaler', 'Drops', 'Other'
  ];

  const units = ['mg', 'mcg', 'g', 'ml', 'L', 'IU', '%', 'Other'];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Information */}
        <div className="space-y-4 md:col-span-2">
          <h4 className="text-sm font-medium text-gray-900">Basic Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Medicine Name *"
              {...register('name', { required: 'Medicine name is required' })}
              error={errors.name?.message}
            />
            <Input
              label="Generic Name"
              {...register('generic_name')}
            />
          </div>
        </div>

        {/* Classification */}
        <div className="space-y-4 md:col-span-2">
          <h4 className="text-sm font-medium text-gray-900">Classification</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                {...register('category')}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Form
              </label>
              <select
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                {...register('form')}
              >
                <option value="">Select Form</option>
                {forms.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <Input
              label="Brand"
              {...register('brand')}
            />
          </div>
        </div>

        {/* Strength & Dosage */}
        <div className="space-y-4 md:col-span-2">
          <h4 className="text-sm font-medium text-gray-900">Strength & Dosage</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Strength"
              {...register('strength')}
              placeholder="e.g., 500"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unit
              </label>
              <select
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                {...register('unit')}
              >
                <option value="">Select Unit</option>
                {units.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <Input
              label="Reorder Level *"
              type="number"
              {...register('reorder_level', { 
                required: 'Reorder level is required',
                min: { value: 1, message: 'Minimum reorder level is 1' }
              })}
              error={errors.reorder_level?.message}
            />
          </div>
        </div>

        {/* Identification */}
        <div className="space-y-4 md:col-span-2">
          <h4 className="text-sm font-medium text-gray-900">Identification</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Barcode"
              {...register('barcode')}
              placeholder="8-13 digits"
            />
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={isSubmitting}
        >
          {initialData ? 'Update Medicine' : 'Add Medicine'}
        </Button>
      </div>
    </form>
  );
};

export default MedicineForm;
