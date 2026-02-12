import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCartIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { saleService } from '../../services/api/sale.service';
import { batchService, Batch } from '../../services/api/batch.service';

const CheckoutSimple: React.FC = () => {
  const navigate = useNavigate();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<any[]>([]);
  
  // Customer info
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [prescriptionId, setPrescriptionId] = useState('');

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async () => {
    try {
      const response = await batchService.getAll();
      if (response.success) {
        const availableBatches = response.data.filter((b: Batch) => b.quantity > 0);
        setBatches(availableBatches);
      }
    } catch (error) {
      console.error('Failed to load batches:', error);
    }
  };

  const handleAddToCart = () => {
    if (!selectedBatch) {
      toast.error('Please select a batch');
      return;
    }

    if (quantity <= 0 || quantity > selectedBatch.quantity) {
      toast.error(`Quantity must be between 1 and ${selectedBatch.quantity}`);
      return;
    }

    const existingItem = cart.find(item => item.batch_id === selectedBatch.batch_id);
    
    if (existingItem) {
      setCart(cart.map(item => 
        item.batch_id === selectedBatch.batch_id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
    } else {
      setCart([
        ...cart,
        {
          batch_id: selectedBatch.batch_id,
          medicine_name: selectedBatch.medicine?.name || 'Unknown',
          batch_number: selectedBatch.batch_number,
          quantity,
          unit_price: selectedBatch.selling_price,
          total_price: quantity * Number(selectedBatch.selling_price)
        }
      ]);
    }

    setSelectedBatch(null);
    setQuantity(1);
    toast.success('Added to cart');
  };

  const handleRemoveFromCart = (batchId: number) => {
    setCart(cart.filter(item => item.batch_id !== batchId));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (item.quantity * Number(item.unit_price)), 0);
  };

  const handleCheckout = async () => {
    if (!customerPhone || !customerName || !prescriptionId) {
      toast.error('Please fill all customer fields');
      return;
    }

    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    try {
      // Remove any spaces from phone number
      const cleanPhone = customerPhone.trim().replace(/\s+/g, '');
      
      const checkoutData = {
        phone: cleanPhone,
        name: customerName,
        prescription_id: prescriptionId,
        items: cart.map(item => ({
          batch_id: item.batch_id,
          quantity: item.quantity
        })),
        payment_method: 'cash' as const
      };

      const response = await saleService.checkout(checkoutData);
      
      if (response.success) {
        toast.success('Checkout successful!');
        navigate(`/sales/invoice/${response.data.invoice_number}`);
      }
    } catch (error: any) {
      console.error('Checkout failed:', error);
      toast.error(error.response?.data?.error || 'Checkout failed');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Simple Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Product Selection */}
        <Card>
          <h3 className="text-lg font-medium text-gray-900 mb-4">1. Select Product</h3>
          
          <div className="space-y-4">
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              value={selectedBatch?.batch_id || ''}
              onChange={(e) => {
                const batch = batches.find(b => b.batch_id === Number(e.target.value));
                setSelectedBatch(batch || null);
              }}
            >
              <option value="">-- Select a batch --</option>
              {batches.map((batch) => (
                <option key={batch.batch_id} value={batch.batch_id}>
                  {batch.medicine?.name || 'Medicine'} - Batch: {batch.batch_number} - 
                  Stock: {batch.quantity} - Price: ETB {batch.selling_price}
                </option>
              ))}
            </select>

            {selectedBatch && (
              <div className="flex gap-4">
                <Input
                  label="Quantity"
                  type="number"
                  min="1"
                  max={selectedBatch.quantity}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
                <Button
                  variant="primary"
                  icon={<PlusIcon className="w-5 h-5" />}
                  onClick={handleAddToCart}
                  className="mt-6"
                >
                  Add
                </Button>
              </div>
            )}
          </div>
        </Card>

        {/* Right Column - Customer Info */}
        <Card>
          <h3 className="text-lg font-medium text-gray-900 mb-4">2. Customer Information</h3>
          
          <div className="space-y-4">
            <Input
              label="Phone Number *"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+251911223344"
              helpText="Enter without spaces"
            />
            <Input
              label="Full Name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer name"
            />
            <Input
              label="Prescription ID *"
              value={prescriptionId}
              onChange={(e) => setPrescriptionId(e.target.value)}
              placeholder="RX-2024-001"
            />
          </div>
        </Card>
      </div>

      {/* Cart */}
      <Card>
        <h3 className="text-lg font-medium text-gray-900 mb-4">3. Cart</h3>
        
        {cart.length === 0 ? (
          <p className="text-center py-8 text-gray-500">Cart is empty</p>
        ) : (
          <>
            <div className="space-y-2">
              {cart.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{item.medicine_name}</p>
                    <p className="text-sm text-gray-500">Batch: {item.batch_number}</p>
                    <p className="text-sm">Qty: {item.quantity} × ETB {item.unit_price}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold">ETB {item.quantity * Number(item.unit_price)}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<TrashIcon className="w-4 h-4 text-red-600" />}
                      onClick={() => handleRemoveFromCart(item.batch_id)}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 mt-4 pt-4">
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-blue-600">ETB {calculateTotal().toFixed(2)}</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              icon={<ShoppingCartIcon className="w-5 h-5" />}
              onClick={handleCheckout}
              className="mt-4"
            >
              Complete Checkout
            </Button>
          </>
        )}
      </Card>
    </div>
  );
};

export default CheckoutSimple;
