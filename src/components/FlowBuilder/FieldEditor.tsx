import React, { useState, useEffect } from 'react';
import { useFlowBuilderStore } from '../../store/flowBuilderStore';
import { ValidationRule, FormField } from '../../types/flow';
import { Plus, Trash2, AlertCircle, Save, CheckCircle, Eye } from 'lucide-react';
import { isFieldComplete } from '../../utils/fieldUtils';

const FieldEditor: React.FC = () => {
  const { 
    selectedFlow, 
    selectedStep, 
    selectedField, 
    updateField 
  } = useFlowBuilderStore();

  const [newOption, setNewOption] = useState({ label: '', value: '' });
  const [newValidation, setNewValidation] = useState<Partial<ValidationRule>>({
    type: 'required',
    message: ''
  });
  const [localField, setLocalField] = useState<FormField | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Sincronizar selectedField com localField
  useEffect(() => {
    if (selectedField) {
      setLocalField({ ...selectedField });
      setHasUnsavedChanges(false);
      setJustSaved(false);
    }
  }, [selectedField?.id]);

  // Reset justSaved after 3 seconds
  useEffect(() => {
    if (justSaved) {
      const timer = setTimeout(() => setJustSaved(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [justSaved]);

  if (!selectedFlow || !selectedStep || !selectedField || !localField) return null;

  const handleLocalFieldUpdate = (field: string, value: any) => {
    setLocalField(prev => prev ? { ...prev, [field]: value } : null);
    setHasUnsavedChanges(true);
    setJustSaved(false);
  };

  const handleSaveField = () => {
    if (!localField) return;
    
    updateField(selectedFlow.id, selectedStep.id, localField);
    setHasUnsavedChanges(false);
    setJustSaved(true);
  };

  const handleDiscardChanges = () => {
    if (selectedField) {
      setLocalField({ ...selectedField });
      setHasUnsavedChanges(false);
      setJustSaved(false);
    }
  };

  // Função legacy para compatibilidade
  const handleFieldUpdate = (field: string, value: any) => {
    handleLocalFieldUpdate(field, value);
  };

  const handleAddOption = () => {
    if (!newOption.label.trim() || !newOption.value.trim()) return;
    
    const options = localField.options || [];
    handleLocalFieldUpdate('options', [
      ...options,
      { ...newOption }
    ]);
    setNewOption({ label: '', value: '' });
  };

  const handleRemoveOption = (index: number) => {
    const options = localField.options || [];
    handleLocalFieldUpdate('options', options.filter((_, i) => i !== index));
  };

  const handleAddValidation = () => {
    if (!newValidation.message?.trim()) return;
    
    const validations = localField.validations || [];
    handleLocalFieldUpdate('validations', [
      ...validations,
      newValidation as ValidationRule
    ]);
    setNewValidation({ type: 'required', message: '' });
  };

  const handleRemoveValidation = (index: number) => {
    const validations = localField.validations || [];
    handleLocalFieldUpdate('validations', validations.filter((_, i) => i !== index));
  };

  const validationTypes = [
    { value: 'required', label: 'Required', hasValue: false },
    { value: 'minLength', label: 'Minimum Length', hasValue: true },
    { value: 'maxLength', label: 'Maximum Length', hasValue: true },
    { value: 'min', label: 'Minimum Value', hasValue: true },
    { value: 'max', label: 'Maximum Value', hasValue: true },
    { value: 'email', label: 'Email Format', hasValue: false },
    { value: 'phone', label: 'Phone Format', hasValue: false },
    { value: 'pattern', label: 'Regex Pattern', hasValue: true }
  ];

  const showOptions = ['select', 'radio', 'checkbox'].includes(localField.type);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header with Save/Status */}
      <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="p-4 lg:p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              <h3 className="text-lg font-semibold text-gray-900">Field Configuration</h3>
              {isFieldComplete(localField) ? (
                <div className="flex items-center space-x-2 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Complete</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2 text-amber-600">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Pending configuration</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className={`p-2 rounded-lg transition-colors ${
                  showPreview 
                    ? 'bg-nubank-purple text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                title="Alternar preview"
              >
                <Eye className="w-4 h-4" />
              </button>
              
              {hasUnsavedChanges && (
                <button
                  onClick={handleDiscardChanges}
                  className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Descartar
                </button>
              )}
              
              <button
                onClick={handleSaveField}
                disabled={!hasUnsavedChanges}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
                  justSaved
                    ? 'bg-green-100 text-green-700 border border-green-200'
                    : hasUnsavedChanges
                    ? 'bg-nubank-purple text-white hover:bg-nubank-darkpurple shadow-sm'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {justSaved ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Salvo!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Field</span>
                  </>
                )}
              </button>
            </div>
          </div>
          
          <p className="text-gray-600 text-sm">
            Configure properties and validations for "{localField.label || 'New Field'}"
          </p>
          
          {hasUnsavedChanges && (
            <div className="mt-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <span className="text-sm text-amber-700">Você tem alterações não salvas</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6">

        <div className="space-y-6">
          {/* Basic Properties */}
          <div className="border border-gray-200 rounded-lg p-3 lg:p-4">
            <h4 className="font-medium text-gray-900 mb-4">Basic Properties</h4>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Field Name (ID)
                </label>
                <input
                  type="text"
                  value={localField.name}
                  onChange={(e) => handleFieldUpdate('name', e.target.value)}
                  className="input-field text-sm"
                  placeholder="field_name"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Used to identify the field in data
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Field Type
                </label>
                <select
                  value={localField.type}
                  onChange={(e) => handleFieldUpdate('type', e.target.value)}
                  className="input-field text-sm"
                >
                  <option value="text">Text</option>
                  <option value="email">Email</option>
                  <option value="phone">Phone</option>
                  <option value="number">Number</option>
                  <option value="select">Select</option>
                  <option value="radio">Radio</option>
                  <option value="checkbox">Checkbox</option>
                  <option value="date">Date</option>
                  <option value="file">File</option>
                </select>
              </div>

              <div className="col-span-1 lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Label (shown to users)
                </label>
                <input
                  type="text"
                  value={localField.label}
                  onChange={(e) => handleFieldUpdate('label', e.target.value)}
                  className="input-field text-sm"
                  placeholder="Enter field label"
                />
              </div>

              <div className="col-span-1 lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Placeholder
                </label>
                <input
                  type="text"
                  value={localField.placeholder || ''}
                  onChange={(e) => handleFieldUpdate('placeholder', e.target.value)}
                  className="input-field text-sm"
                  placeholder="Enter placeholder text"
                />
              </div>

              <div className="col-span-1 lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (help text)
                </label>
                <textarea
                  value={localField.description || ''}
                  onChange={(e) => handleFieldUpdate('description', e.target.value)}
                  className="input-field text-sm resize-none"
                  rows={2}
                  placeholder="Optional help text for users"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Default Value
                </label>
                <input
                  type="text"
                  value={localField.defaultValue?.toString() || ''}
                  onChange={(e) => handleFieldUpdate('defaultValue', e.target.value)}
                  className="input-field text-sm"
                  placeholder="Default value"
                />
              </div>

              <div className="flex items-center">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={localField.required}
                    onChange={(e) => handleFieldUpdate('required', e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm font-medium text-gray-700">Required Field</span>
                </label>
              </div>
            </div>
          </div>

          {/* Length Constraints (for text fields) */}
          {['text', 'email', 'phone'].includes(localField.type) && (
            <div className="border border-gray-200 rounded-lg p-3 lg:p-4">
              <h4 className="font-medium text-gray-900 mb-4">Length Constraints</h4>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Minimum Length
                  </label>
                  <input
                    type="number"
                    value={localField.minLength || ''}
                    onChange={(e) => handleFieldUpdate('minLength', e.target.value ? parseInt(e.target.value) : undefined)}
                    className="input-field text-sm"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Maximum Length
                  </label>
                  <input
                    type="number"
                    value={localField.maxLength || ''}
                    onChange={(e) => handleFieldUpdate('maxLength', e.target.value ? parseInt(e.target.value) : undefined)}
                    className="input-field text-sm"
                    min="1"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Options (for select, radio, checkbox) */}
          {showOptions && (
            <div className="border border-gray-200 rounded-lg p-3 lg:p-4">
              <h4 className="font-medium text-gray-900 mb-4">Options</h4>
              
              <div className="space-y-3 mb-4">
                {(localField.options || []).map((option, index) => (
                  <div key={index} className="flex items-center space-x-3 p-2 bg-gray-50 rounded">
                    <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={option.label}
                        onChange={(e) => {
                          const options = [...(localField.options || [])];
                          options[index] = { ...option, label: e.target.value };
                          handleFieldUpdate('options', options);
                        }}
                        className="input-field text-sm"
                        placeholder="Display label"
                      />
                      <input
                        type="text"
                        value={option.value}
                        onChange={(e) => {
                          const options = [...(localField.options || [])];
                          options[index] = { ...option, value: e.target.value };
                          handleFieldUpdate('options', options);
                        }}
                        className="input-field text-sm"
                        placeholder="Value"
                      />
                    </div>
                    <button
                      onClick={() => handleRemoveOption(index)}
                      className="p-1 hover:bg-red-100 rounded"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center space-x-3 p-2 border border-gray-300 rounded">
                <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newOption.label}
                    onChange={(e) => setNewOption({ ...newOption, label: e.target.value })}
                    className="input-field text-sm"
                    placeholder="Display label"
                  />
                  <input
                    type="text"
                    value={newOption.value}
                    onChange={(e) => setNewOption({ ...newOption, value: e.target.value })}
                    className="input-field text-sm"
                    placeholder="Value"
                  />
                </div>
                <button
                  onClick={handleAddOption}
                  disabled={!newOption.label.trim() || !newOption.value.trim()}
                  className="p-1 hover:bg-green-100 rounded disabled:opacity-50"
                >
                  <Plus className="w-4 h-4 text-green-500" />
                </button>
              </div>
            </div>
          )}

          {/* Validation Rules */}
          <div className="border border-gray-200 rounded-lg p-3 lg:p-4">
            <h4 className="font-medium text-gray-900 mb-4">Validation Rules</h4>
            
            <div className="space-y-3 mb-4">
              {(localField.validations || []).map((validation, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-amber-50 border border-amber-200 rounded">
                  <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="font-medium text-sm text-gray-900">
                      {validationTypes.find(vt => vt.value === validation.type)?.label}
                      {validation.value && `: ${validation.value}`}
                    </div>
                    <div className="text-sm text-gray-600">
                      {validation.message}
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveValidation(index)}
                    className="p-1 hover:bg-red-100 rounded"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              ))}
            </div>

            <div className="border border-gray-300 rounded p-3 space-y-3">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <select
                  value={newValidation.type}
                  onChange={(e) => setNewValidation({ 
                    ...newValidation, 
                    type: e.target.value as ValidationRule['type'] 
                  })}
                  className="input-field text-sm"
                >
                  {validationTypes.map(vt => (
                    <option key={vt.value} value={vt.value}>
                      {vt.label}
                    </option>
                  ))}
                </select>

                {validationTypes.find(vt => vt.value === newValidation.type)?.hasValue && (
                  <input
                    type="text"
                    value={newValidation.value?.toString() || ''}
                    onChange={(e) => setNewValidation({ 
                      ...newValidation, 
                      value: e.target.value 
                    })}
                    className="input-field text-sm"
                    placeholder="Validation value"
                  />
                )}
              </div>

              <input
                type="text"
                value={newValidation.message || ''}
                onChange={(e) => setNewValidation({ 
                  ...newValidation, 
                  message: e.target.value 
                })}
                className="input-field text-sm w-full"
                placeholder="Error message to show when validation fails"
              />

              <button
                onClick={handleAddValidation}
                disabled={!newValidation.message?.trim()}
                className="btn-primary text-sm disabled:opacity-50"
              >
                <Plus className="w-3 h-3 mr-1" />
                Add Validation
              </button>
            </div>
          </div>

          {/* Field Preview */}
          <div className="border border-gray-200 rounded-lg p-3 lg:p-4">
            <h4 className="font-medium text-gray-900 mb-4">Preview</h4>
            
            <div className="bg-gray-50 p-4 rounded border">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {localField.label}
                {localField.required && <span className="text-red-500 ml-1">*</span>}
              </label>
              
              {localField.description && (
                <p className="text-xs text-gray-600 mb-2">{localField.description}</p>
              )}

              {localField.type === 'text' && (
                <input
                  type="text"
                  placeholder={localField.placeholder}
                  className="input-field text-sm"
                  disabled
                />
              )}

              {localField.type === 'email' && (
                <input
                  type="email"
                  placeholder={localField.placeholder}
                  className="input-field text-sm"
                  disabled
                />
              )}

              {localField.type === 'number' && (
                <input
                  type="number"
                  placeholder={localField.placeholder}
                  className="input-field text-sm"
                  disabled
                />
              )}

              {localField.type === 'select' && (
                <select className="input-field text-sm" disabled>
                  <option>{localField.placeholder || 'Select an option'}</option>
                  {(localField.options || []).map((option, index) => (
                    <option key={index} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}

              {localField.type === 'radio' && (
                <div className="space-y-2">
                  {(localField.options || []).map((option, index) => (
                    <label key={index} className="flex items-center">
                      <input
                        type="radio"
                        name={`preview-${localField.id}`}
                        value={option.value}
                        className="mr-2"
                        disabled
                      />
                      <span className="text-sm">{option.label}</span>
                    </label>
                  ))}
                </div>
              )}

              {localField.type === 'checkbox' && (
                <div className="space-y-2">
                  {(localField.options || []).map((option, index) => (
                    <label key={index} className="flex items-center">
                      <input
                        type="checkbox"
                        value={option.value}
                        className="mr-2"
                        disabled
                      />
                      <span className="text-sm">{option.label}</span>
                    </label>
                  ))}
                </div>
              )}

              {localField.type === 'date' && (
                <input
                  type="date"
                  className="input-field text-sm"
                  disabled
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FieldEditor;
