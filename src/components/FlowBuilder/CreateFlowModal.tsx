import React, { useState } from 'react';
import { useFlowBuilderStore } from '../../store/flowBuilderStore';
import { CreateFlowRequest, ProductType, Country } from '../../types/flow';
import { X, Plus } from 'lucide-react';

interface CreateFlowModalProps {
  onClose?: () => void;
}

const CreateFlowModal: React.FC<CreateFlowModalProps> = ({ onClose }) => {
  const { createFlow } = useFlowBuilderStore();
  const [isOpen, setIsOpen] = useState(!!onClose);
  const [formData, setFormData] = useState<CreateFlowRequest>({
    name: '',
    description: '',
    productType: 'credit_card',
    country: 'BR'
  });

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setIsOpen(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.description.trim()) {
      return;
    }

    createFlow(formData);
    handleClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const productOptions = [
    { value: 'credit_card', label: '💳 Credit Card', description: 'Apply for a credit card' },
    { value: 'account', label: '🏦 Bank Account', description: 'Open a new bank account' },
    { value: 'loan', label: '💰 Personal Loan', description: 'Apply for a personal loan' },
    { value: 'crypto', label: '₿ Crypto', description: 'Start with cryptocurrency' }
  ];

  const countryOptions = [
    { value: 'BR', label: '🇧🇷 Brazil', description: 'Brazilian market' },
    { value: 'CO', label: '🇨🇴 Colombia', description: 'Colombian market' },
    { value: 'MX', label: '🇲🇽 Mexico', description: 'Mexican market' }
  ];

  if (!isOpen && !onClose) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="btn-primary flex items-center space-x-2"
      >
        <Plus className="w-4 h-4" />
        <span>Create New Flow</span>
      </button>
    );
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Create New Flow</h2>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Flow Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Flow Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Credit Card Application"
                className="input-field"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe what this flow is for..."
                rows={3}
                className="input-field resize-none"
                required
              />
            </div>

            {/* Product Type */}
            <div>
              <label htmlFor="productType" className="block text-sm font-medium text-gray-700 mb-2">
                Product Type
              </label>
              <div className="space-y-2">
                {productOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                      formData.productType === option.value
                        ? 'border-nubank-purple bg-nubank-purple/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="productType"
                      value={option.value}
                      checked={formData.productType === option.value}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 text-sm">{option.label}</div>
                      <div className="text-xs text-gray-500">{option.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Country */}
            <div>
              <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-2">
                Country
              </label>
              <div className="space-y-2">
                {countryOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                      formData.country === option.value
                        ? 'border-nubank-purple bg-nubank-purple/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="country"
                      value={option.value}
                      checked={formData.country === option.value}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 text-sm">{option.label}</div>
                      <div className="text-xs text-gray-500">{option.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!formData.name.trim() || !formData.description.trim()}
                className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Flow
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreateFlowModal;
