import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateOrder } from '../hooks/useOrders';
import FileUpload from '../components/FileUpload';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const CreateOrder: React.FC = () => {
  const navigate = useNavigate();
  const createOrderMutation = useCreateOrder();

  const [formData, setFormData] = useState({
    customerName: '',
    orderAmount: '',
  });
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.customerName.trim()) {
      newErrors.customerName = 'Customer name is required';
    }

    if (!formData.orderAmount.trim()) {
      newErrors.orderAmount = 'Order amount is required';
    } else {
      const amount = parseFloat(formData.orderAmount);
      if (isNaN(amount) || amount <= 0) {
        newErrors.orderAmount = 'Order amount must be a positive number';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const orderData = {
        customerName: formData.customerName.trim(),
        orderAmount: parseFloat(formData.orderAmount),
        invoiceFile: invoiceFile || undefined,
      };

      const createdOrder = await createOrderMutation.mutateAsync(orderData);
      navigate(`/orders/${createdOrder.orderId}`);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
        >
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Dashboard
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Create New Order</h1>
        <p className="text-gray-600 mt-1">Fill in the details to create a new order</p>
      </div>

      {/* Form */}
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Customer Name */}
          <div>
            <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 mb-2">
              Customer Name *
            </label>
            <input
              type="text"
              id="customerName"
              name="customerName"
              value={formData.customerName}
              onChange={handleInputChange}
              className={`input-field ${errors.customerName ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="Enter customer name"
              disabled={createOrderMutation.isPending}
            />
            {errors.customerName && (
              <p className="mt-1 text-sm text-red-600">{errors.customerName}</p>
            )}
          </div>

          {/* Order Amount */}
          <div>
            <label htmlFor="orderAmount" className="block text-sm font-medium text-gray-700 mb-2">
              Order Amount ($) *
            </label>
            <input
              type="number"
              id="orderAmount"
              name="orderAmount"
              value={formData.orderAmount}
              onChange={handleInputChange}
              className={`input-field ${errors.orderAmount ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="0.00"
              min="0"
              step="0.01"
              disabled={createOrderMutation.isPending}
            />
            {errors.orderAmount && (
              <p className="mt-1 text-sm text-red-600">{errors.orderAmount}</p>
            )}
          </div>

          {/* Invoice Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Invoice (PDF)
            </label>
            <FileUpload
              onFileSelect={setInvoiceFile}
              accept=".pdf"
              maxSize={10}
            />
            <p className="mt-1 text-sm text-gray-500">
              Optional: Upload an invoice PDF file (max 10MB)
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn-secondary"
              disabled={createOrderMutation.isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex items-center space-x-2"
              disabled={createOrderMutation.isPending}
            >
              {createOrderMutation.isPending ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Creating...</span>
                </>
              ) : (
                <span>Create Order</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateOrder;