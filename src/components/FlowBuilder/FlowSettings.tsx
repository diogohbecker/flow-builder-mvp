import React, { useState } from 'react';
import { useFlowBuilderStore } from '../../store/flowBuilderStore';
import { ProductType, Country } from '../../types/flow';
import { X, Save, Archive, RotateCcw, Settings, Trash2 } from 'lucide-react';
import { useUserPreferences } from '../../hooks/useUserPreferences';

interface FlowSettingsProps {
  onClose: () => void;
}

const FlowSettings: React.FC<FlowSettingsProps> = ({ onClose }) => {
  const { selectedFlow, updateFlow } = useFlowBuilderStore();
  const { preferences, updatePreferences } = useUserPreferences();
  
  const [formData, setFormData] = useState({
    name: selectedFlow?.name || '',
    description: selectedFlow?.description || '',
    productType: selectedFlow?.productType || 'credit_card' as ProductType,
    country: selectedFlow?.country || 'BR' as Country,
    isActive: selectedFlow?.isActive || true,
    estimatedCompletionTime: selectedFlow?.estimatedCompletionTime || 5,
    tags: selectedFlow?.tags?.join(', ') || ''
  });

  if (!selectedFlow) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSave = () => {
    const updatedFlow = {
      ...selectedFlow,
      name: formData.name,
      description: formData.description,
      productType: formData.productType,
      country: formData.country,
      isActive: formData.isActive,
      estimatedCompletionTime: formData.estimatedCompletionTime,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(Boolean)
    };

    updateFlow(updatedFlow);
    onClose();
  };

  const productOptions = [
    { value: 'credit_card', label: '💳 Credit Card' },
    { value: 'account', label: '🏦 Bank Account' },
    { value: 'loan', label: '💰 Personal Loan' },
    { value: 'crypto', label: '₿ Crypto' }
  ];

  const countryOptions = [
    { value: 'BR', label: '🇧🇷 Brazil' },
    { value: 'CO', label: '🇨🇴 Colombia' },
    { value: 'MX', label: '🇲🇽 Mexico' }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Flow Settings</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-4">Basic Information</h3>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Flow Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="input-field resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="productType" className="block text-sm font-medium text-gray-700 mb-1">
                    Product Type
                  </label>
                  <select
                    id="productType"
                    name="productType"
                    value={formData.productType}
                    onChange={handleChange}
                    className="input-field"
                  >
                    {productOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                    Country
                  </label>
                  <select
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="input-field"
                  >
                    {countryOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="estimatedCompletionTime" className="block text-sm font-medium text-gray-700 mb-1">
                  Estimated Completion Time (minutes)
                </label>
                <input
                  type="number"
                  id="estimatedCompletionTime"
                  name="estimatedCompletionTime"
                  value={formData.estimatedCompletionTime}
                  onChange={handleChange}
                  min="1"
                  max="60"
                  className="input-field"
                />
              </div>

              <div>
                <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="e.g., acquisition, credit_card, high_value"
                  className="input-field"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use tags to organize and filter flows
                </p>
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-4">Status</h3>
            
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900">Active Flow</div>
                <div className="text-sm text-gray-600">
                  When active, this flow can be used by users
                </div>
              </div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-4 h-4 text-nubank-purple border-gray-300 rounded focus:ring-nubank-purple"
                />
                <span className="ml-2 text-sm text-gray-700">
                  {formData.isActive ? 'Active' : 'Inactive'}
                </span>
              </label>
            </div>
          </div>

          {/* Flow Statistics */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-4">Flow Statistics</h3>
            
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900">{selectedFlow.steps.length}</div>
                <div className="text-sm text-gray-600">Steps</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {selectedFlow.steps.reduce((total, step) => total + step.fields.length, 0)}
                </div>
                <div className="text-sm text-gray-600">Fields</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {selectedFlow.steps.reduce((total, step) => total + step.conditionalLogic.length, 0)}
                </div>
                <div className="text-sm text-gray-600">Conditions</div>
              </div>
            </div>
          </div>

          {/* Metadata */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-4">Metadata</h3>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Created:</span>
                <span className="text-gray-900">
                  {selectedFlow.createdAt.toLocaleDateString()} by {selectedFlow.createdBy}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Last Updated:</span>
                <span className="text-gray-900">
                  {selectedFlow.updatedAt.toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Flow ID:</span>
                <span className="text-gray-900 font-mono text-xs">
                  {selectedFlow.id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Version:</span>
                <span className="text-gray-900">
                  {selectedFlow.currentVersionId}
                </span>
              </div>
            </div>
          </div>

          {/* User Preferences */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-4 flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span>User Preferences</span>
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900">Field Deletion UX</div>
                  <div className="text-sm text-gray-600">
                    Choose how you want to confirm field deletions
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-700">
                    {preferences.fieldDeletionUX === 'popup' ? 'Pop-up' : 'Confirmation Bar'}
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.fieldDeletionUX === 'confirmation_bar'}
                      onChange={(e) => {
                        updatePreferences({
                          fieldDeletionUX: e.target.checked ? 'confirmation_bar' : 'popup'
                        });
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-nubank-purple/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-nubank-purple"></div>
                  </label>
                </div>
              </div>
              
              <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded border">
                <div className="font-medium mb-1">💡 UX Options:</div>
                <div className="space-y-1">
                  <div><strong>Pop-up:</strong> Traditional confirmation dialog (old UX)</div>
                  <div><strong>Confirmation Bar:</strong> Inline confirmation with undo option (new UX)</div>
                </div>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border border-red-200 rounded-lg p-4 bg-red-50">
            <h3 className="font-medium text-red-900 mb-4">Danger Zone</h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-red-900">Archive Flow</div>
                  <div className="text-sm text-red-700">
                    Archive this flow to hide it from the active flows list
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to archive this flow?')) {
                      updateFlow({ ...selectedFlow, isActive: false });
                      onClose();
                    }
                  }}
                  className="flex items-center space-x-2 px-3 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Archive className="w-4 h-4" />
                  <span>Archive</span>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-red-900">Reset to Template</div>
                  <div className="text-sm text-red-700">
                    Reset this flow to its original template state
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to reset this flow? All custom changes will be lost.')) {
                      // Implementation would reset to template
                      alert('Reset functionality would be implemented here');
                    }
                  }}
                  className="flex items-center space-x-2 px-3 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-red-900">Delete Flow</div>
                  <div className="text-sm text-red-700">
                    Permanently delete this flow. This action cannot be undone.
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (window.confirm(`Are you sure you want to permanently delete "${selectedFlow.name}"? This action cannot be undone.`)) {
                      if (window.confirm('This will permanently delete the flow and all its data. Type "DELETE" to confirm.')) {
                        useFlowBuilderStore.getState().deleteFlow(selectedFlow.id);
                        onClose();
                      }
                    }
                  }}
                  className="flex items-center space-x-2 px-3 py-2 text-sm bg-red-700 text-white rounded-lg hover:bg-red-800 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="btn-primary flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlowSettings;
