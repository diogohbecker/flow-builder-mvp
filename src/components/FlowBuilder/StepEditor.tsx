import React, { useState, useEffect } from 'react';
import { useFlowBuilderStore } from '../../store/flowBuilderStore';
import { FormField, FieldType, FlowStep } from '../../types/flow';
import { 
  Plus, 
  Settings, 
  Type, 
  Mail, 
  Phone, 
  Hash, 
  List, 
  CheckSquare, 
  Calendar,
  Upload,
  Trash2,
  GripVertical,
  Save,
  AlertCircle,
  Eye,
  EyeOff,
  Edit3,
  CheckCircle
} from 'lucide-react';
import FieldEditor from './FieldEditor';
import MobilePreview from './MobilePreview';
import { useUserPreferences } from '../../hooks/useUserPreferences';
import { brazilianFieldTemplates, brazilianFieldSets } from '../../utils/brazilianFieldTemplates';
import { isFieldComplete, countCompleteFields } from '../../utils/fieldUtils';

const StepEditor: React.FC = () => {
  const { 
    selectedFlow, 
    selectedStep, 
    selectedField,
    selectField,
    updateStep, 
    addField, 
    deleteField,
    reorderFields
  } = useFlowBuilderStore();

  const [showFieldSelector, setShowFieldSelector] = useState(false);
  const [draggedField, setDraggedField] = useState<string | null>(null);
  const [pendingChanges, setPendingChanges] = useState<Partial<FlowStep>>({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [fieldMarkedForDeletion, setFieldMarkedForDeletion] = useState<FormField | null>(null);
  const [showMobilePreview, setShowMobilePreview] = useState(true);
  const [fieldSelectorTab, setFieldSelectorTab] = useState<'templates' | 'sets' | 'basic'>('templates');
  const { preferences } = useUserPreferences();

  // Reset pending changes when step changes
  useEffect(() => {
    setPendingChanges({});
    setHasUnsavedChanges(false);
    setFieldMarkedForDeletion(null);
  }, [selectedStep?.id]);

  if (!selectedFlow || !selectedStep) return null;

  // Get current step data including pending changes
  const currentStepData = {
    ...selectedStep,
    ...pendingChanges
  };

  // Get current fields (always use the most up-to-date fields from selectedStep)
  const currentFields = selectedStep.fields;

  const handleStepUpdate = (field: string, value: any) => {
    setPendingChanges(prev => ({
      ...prev,
      [field]: value
    }));
    setHasUnsavedChanges(true);
  };

  const handleSaveChanges = () => {
    if (hasUnsavedChanges) {
      updateStep(selectedFlow.id, {
        ...selectedStep,
        ...pendingChanges
      });
      setPendingChanges({});
      setHasUnsavedChanges(false);
    }
  };

  const handleDiscardChanges = () => {
    setPendingChanges({});
    setHasUnsavedChanges(false);
  };

  const handleAddField = (fieldType: FieldType) => {
    const fieldCount = currentFields.length + 1;
    const newField: Omit<FormField, 'id'> = {
      name: `field_${fieldCount}`,
      label: `Field ${fieldCount}`,
      type: fieldType,
      placeholder: '',
      description: '',
      required: false,
      validations: []
    };

    const createdField = addField(selectedFlow.id, selectedStep.id, newField);
    selectField(createdField);
    setShowFieldSelector(false);
  };

  const handleAddFieldFromTemplate = (templateId: string) => {
    const template = brazilianFieldTemplates.find(t => t.id === templateId);
    if (!template) return;

    const createdField = addField(selectedFlow.id, selectedStep.id, template.template);
    selectField(createdField);
    setShowFieldSelector(false);
  };

  const handleAddFieldSet = (setId: string) => {
    const fieldSet = brazilianFieldSets.find(s => s.id === setId);
    if (!fieldSet) return;

    const fields = fieldSet.fields.map(fieldId => {
      const template = brazilianFieldTemplates.find(t => t.id === fieldId);
      return template?.template;
    }).filter(Boolean);

    // Adiciona todos os campos do conjunto
    fields.forEach(fieldTemplate => {
      if (fieldTemplate) {
        addField(selectedFlow.id, selectedStep.id, fieldTemplate);
      }
    });

    setShowFieldSelector(false);
  };

  const handleDeleteField = (field: FormField) => {
    // Usar a preferência do usuário para decidir qual UX mostrar
    if (preferences.fieldDeletionUX === 'popup') {
      // UX tradicional com popup
      if (window.confirm(`Are you sure you want to delete "${field.label}"?`)) {
        deleteField(selectedFlow.id, selectedStep.id, field.id);
        if (selectedField?.id === field.id) {
          selectField(null);
        }
        // A UI será atualizada automaticamente após a exclusão
      }
    } else {
      // Nova UX com barra de confirmação
      setFieldMarkedForDeletion(field);
    }
  };

  const handleConfirmDeletion = () => {
    if (fieldMarkedForDeletion) {
      // Salvar referências antes da exclusão
      const fieldToDelete = fieldMarkedForDeletion;
      const wasSelectedField = selectedField?.id === fieldToDelete.id;
      
      // Executar a exclusão
      deleteField(selectedFlow.id, selectedStep.id, fieldToDelete.id);
      
      // Limpar seleção se o campo deletado estava selecionado
      if (wasSelectedField) {
        selectField(null);
      }
      
      // Limpar estado de confirmação
      setFieldMarkedForDeletion(null);
      
      // Garantir que pendingChanges não interfira com a atualização
      // A store atualiza os dados e os componentes React re-renderizam automaticamente
    }
  };

  const handleCancelDeletion = () => {
    setFieldMarkedForDeletion(null);
  };

  const handleDragStart = (e: React.DragEvent, fieldId: string) => {
    setDraggedField(fieldId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetFieldId: string) => {
    e.preventDefault();
    
    if (!draggedField || draggedField === targetFieldId) return;

    const draggedIndex = currentFields.findIndex(f => f.id === draggedField);
    const targetIndex = currentFields.findIndex(f => f.id === targetFieldId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    // Reorder fields
    const newFields = [...currentFields];
    const [removed] = newFields.splice(draggedIndex, 1);
    newFields.splice(targetIndex, 0, removed);

    reorderFields(selectedFlow.id, selectedStep.id, newFields);
    setDraggedField(null);
  };

  const fieldTypes = [
    { type: 'text' as FieldType, label: 'Text', icon: Type, description: 'Single line text input' },
    { type: 'email' as FieldType, label: 'Email', icon: Mail, description: 'Email address input' },
    { type: 'phone' as FieldType, label: 'Phone', icon: Phone, description: 'Phone number input' },
    { type: 'number' as FieldType, label: 'Number', icon: Hash, description: 'Numeric input' },
    { type: 'select' as FieldType, label: 'Select', icon: List, description: 'Dropdown selection' },
    { type: 'radio' as FieldType, label: 'Radio', icon: CheckSquare, description: 'Single choice options' },
    { type: 'checkbox' as FieldType, label: 'Checkbox', icon: CheckSquare, description: 'Multiple choice options' },
    { type: 'date' as FieldType, label: 'Date', icon: Calendar, description: 'Date picker' },
    { type: 'file' as FieldType, label: 'File', icon: Upload, description: 'File upload' }
  ];

  return (
    <div className="flex h-full">
      {/* Step Properties */}
      <div className="w-72 lg:w-64 xl:w-72 border-r border-gray-200 bg-white">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900">Step Properties</h3>
              {hasUnsavedChanges && (
                <div className="w-2 h-2 bg-amber-500 rounded-full" title="Unsaved changes" />
              )}
            </div>
            
            {/* Mobile Preview Toggle */}
            <button
              onClick={() => setShowMobilePreview(!showMobilePreview)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title={showMobilePreview ? 'Hide mobile preview' : 'Show mobile preview'}
            >
              {showMobilePreview ? (
                <EyeOff className="w-4 h-4 text-gray-500" />
              ) : (
                <Eye className="w-4 h-4 text-gray-500" />
              )}
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Step Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Step Name
              </label>
              <input
                type="text"
                value={currentStepData.name}
                onChange={(e) => handleStepUpdate('name', e.target.value)}
                className="input-field text-sm"
                placeholder="Enter step name"
              />
            </div>

            {/* Step Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title (shown to users)
              </label>
              <input
                type="text"
                value={currentStepData.title}
                onChange={(e) => handleStepUpdate('title', e.target.value)}
                className="input-field text-sm"
                placeholder="Enter step title"
              />
            </div>

            {/* Step Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={currentStepData.description || ''}
                onChange={(e) => handleStepUpdate('description', e.target.value)}
                className="input-field text-sm resize-none"
                rows={3}
                placeholder="Enter step description"
              />
            </div>

            {/* Step Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Step Type
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={currentStepData.isStartStep || false}
                    onChange={(e) => handleStepUpdate('isStartStep', e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">Start Step</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={currentStepData.isEndStep || false}
                    onChange={(e) => handleStepUpdate('isEndStep', e.target.checked)}
                    className="mr-2"
                  />
                  <span className="text-sm">End Step</span>
                </label>
              </div>
            </div>

            {/* Next Step */}
            {!currentStepData.isEndStep && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Next Step
                </label>
                <select
                  value={currentStepData.nextStepId || ''}
                  onChange={(e) => handleStepUpdate('nextStepId', e.target.value || undefined)}
                  className="input-field text-sm"
                >
                  <option value="">Auto (next in order)</option>
                  {selectedFlow.steps
                    .filter(step => step.id !== selectedStep.id)
                    .sort((a, b) => a.order - b.order)
                    .map(step => (
                      <option key={step.id} value={step.id}>
                        {step.name}
                      </option>
                    ))
                  }
                </select>
              </div>
            )}
          </div>

          {/* Save/Discard Actions */}
          {hasUnsavedChanges && (
            <div className="px-4 py-3 bg-amber-50 border-t border-amber-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  <span className="text-sm text-amber-700 font-medium">
                    You have unsaved changes
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleDiscardChanges}
                    className="text-sm px-3 py-1 text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    Discard
                  </button>
                  <button
                    onClick={handleSaveChanges}
                    className="text-sm px-3 py-1 bg-nubank-purple text-white rounded hover:bg-nubank-darkpurple transition-colors flex items-center space-x-1"
                  >
                    <Save className="w-3 h-3" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Fields List */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-medium text-gray-900">Fields</h4>
                          {currentFields.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                {countCompleteFields(currentFields).complete} of {countCompleteFields(currentFields).total} complete
              </p>
            )}
            </div>
            <button
              onClick={() => setShowFieldSelector(true)}
              className="text-sm btn-primary"
            >
              <Plus className="w-3 h-3 mr-1" />
              Add
            </button>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {currentFields.map((field) => (
              <div
                key={field.id}
                draggable
                onDragStart={(e) => handleDragStart(e, field.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, field.id)}
                className={`group p-3 rounded-lg border cursor-pointer transition-all ${
                  selectedField?.id === field.id
                    ? 'border-nubank-purple bg-nubank-purple/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => selectField(field)}
              >
                <div className="flex items-center space-x-3">
                  <GripVertical className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100" />
                  
                  {/* Status Indicator */}
                  <div className="flex-shrink-0">
                    {isFieldComplete(field) ? (
                      <div className="w-3 h-3 bg-green-500 rounded-full" title="Complete field" />
                    ) : field.label.trim() ? (
                      <div className="w-3 h-3 bg-amber-500 rounded-full" title="Pending configuration" />
                    ) : (
                      <div className="w-3 h-3 bg-gray-300 rounded-full" title="Empty field" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <div className="font-medium text-sm text-gray-900 truncate">
                        {field.label || 'New Field'}
                      </div>
                      {isFieldComplete(field) && (
                        <CheckCircle className="w-3 h-3 text-green-500" />
                      )}
                    </div>
                    <div className="text-xs text-gray-500 capitalize">
                      {field.type} {field.required && '• Required'}
                      {!isFieldComplete(field) && field.label.trim() && (
                        <span className="text-amber-600"> • Pending configuration</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        selectField(field);
                      }}
                      className="p-1 hover:bg-gray-200 rounded transition-colors"
                      title="Edit field"
                    >
                      <Edit3 className="w-3 h-3 text-gray-500" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteField(field);
                      }}
                      className="p-1 hover:bg-red-100 rounded transition-colors"
                      title="Delete field"
                    >
                      <Trash2 className="w-3 h-3 text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            )            )}

            {currentFields.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Type className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium text-gray-700 mb-2">No fields added</p>
                <p className="text-sm mb-4">Add fields to collect user information</p>
                <button
                  onClick={() => setShowFieldSelector(true)}
                  className="btn-primary"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add first field
                </button>
              </div>
            )}
          </div>

          {/* Field Deletion Confirmation */}
          {fieldMarkedForDeletion && (
            <div className="mx-4 mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-red-800">
                    Delete "{fieldMarkedForDeletion.label}"?
                  </p>
                  <p className="text-xs text-red-600 mt-1">
                    This action cannot be undone. The field and all its data will be permanently removed.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end space-x-2 mt-3">
                <button
                  onClick={handleCancelDeletion}
                  className="text-sm px-3 py-1 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDeletion}
                  className="text-sm px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors flex items-center space-x-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete Field</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Field Editor */}
      <div className="flex-1 border-r border-gray-200">
        {selectedField ? (
          <FieldEditor />
        ) : (
          <div className="flex items-center justify-center h-full bg-gray-50">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Settings className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Field Selected</h3>
              <p className="text-gray-500 mb-4">
                Select a field from the sidebar to configure its properties.
              </p>
              {currentFields.length === 0 && (
                <button
                  onClick={() => setShowFieldSelector(true)}
                  className="btn-primary"
                >
                  Add First Field
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Preview */}
      {showMobilePreview && <MobilePreview step={currentStepData} />}

      {/* Enhanced Field Selector Modal */}
      {showFieldSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[85vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Add Field</h3>
              <p className="text-gray-600 text-sm mt-1">Choose a pre-configured field or create a custom one</p>
            </div>
            
            {/* Tabs */}
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6" aria-label="Tabs">
                <button
                  onClick={() => setFieldSelectorTab('templates')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    fieldSelectorTab === 'templates'
                      ? 'border-nubank-purple text-nubank-purple'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  📋 Brazilian Templates
                </button>
                <button
                  onClick={() => setFieldSelectorTab('sets')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    fieldSelectorTab === 'sets'
                      ? 'border-nubank-purple text-nubank-purple'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  📦 Quick Sets
                </button>
                <button
                  onClick={() => setFieldSelectorTab('basic')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    fieldSelectorTab === 'basic'
                      ? 'border-nubank-purple text-nubank-purple'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  ⚙️ Basic Fields
                </button>
              </nav>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {fieldSelectorTab === 'templates' && (
                <div>
                  {/* Categories */}
                  {['basic', 'brazilian', 'address', 'financial'].map(category => {
                    const categoryTemplates = brazilianFieldTemplates.filter(t => t.category === category);
                    if (categoryTemplates.length === 0) return null;

                    const categoryNames = {
                      basic: 'Basic Fields',
                      brazilian: 'Brazilian Documents',
                      address: 'Address',
                      financial: 'Dados Financeiros'
                    };

                    return (
                      <div key={category} className="mb-6">
                        <h4 className="font-medium text-gray-900 mb-3">{categoryNames[category as keyof typeof categoryNames]}</h4>
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                          {categoryTemplates.map((template) => (
                            <button
                              key={template.id}
                              onClick={() => handleAddFieldFromTemplate(template.id)}
                              className="p-4 border border-gray-200 rounded-lg hover:border-nubank-purple hover:bg-nubank-purple/5 transition-colors text-left group"
                            >
                              <div className="flex items-center space-x-3 mb-2">
                                <span className="text-xl">{template.icon}</span>
                                <span className="font-medium text-gray-900 group-hover:text-nubank-purple">{template.name}</span>
                              </div>
                              <p className="text-sm text-gray-600">{template.description}</p>
                              <div className="text-xs text-gray-500 mt-2">
                                {template.template.placeholder && (
                                  <span className="bg-gray-100 px-2 py-1 rounded">ex: {template.template.placeholder}</span>
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {fieldSelectorTab === 'sets' && (
                <div>
                  <p className="text-gray-600 text-sm mb-4">Add multiple related fields at once</p>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {brazilianFieldSets.map((fieldSet) => (
                      <button
                        key={fieldSet.id}
                        onClick={() => handleAddFieldSet(fieldSet.id)}
                        className="p-6 border border-gray-200 rounded-lg hover:border-nubank-purple hover:bg-nubank-purple/5 transition-colors text-left group"
                      >
                        <div className="flex items-center space-x-3 mb-3">
                          <span className="text-2xl">{fieldSet.icon}</span>
                          <span className="font-medium text-gray-900 text-lg group-hover:text-nubank-purple">{fieldSet.name}</span>
                        </div>
                        <p className="text-gray-600 mb-3">{fieldSet.description}</p>
                        <div className="flex flex-wrap gap-1">
                          {fieldSet.fields.map(fieldId => {
                            const template = brazilianFieldTemplates.find(t => t.id === fieldId);
                            return template ? (
                              <span key={fieldId} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                {template.name}
                              </span>
                            ) : null;
                          })}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {fieldSelectorTab === 'basic' && (
                <div>
                  <p className="text-gray-600 text-sm mb-4">Basic fields for manual customization</p>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {fieldTypes.map((fieldType) => (
                      <button
                        key={fieldType.type}
                        onClick={() => handleAddField(fieldType.type)}
                        className="p-4 border border-gray-200 rounded-lg hover:border-nubank-purple hover:bg-nubank-purple/5 transition-colors text-left group"
                      >
                        <div className="flex items-center space-x-3 mb-2">
                          <fieldType.icon className="w-5 h-5 text-nubank-purple" />
                          <span className="font-medium text-gray-900 group-hover:text-nubank-purple">{fieldType.label}</span>
                        </div>
                        <p className="text-sm text-gray-600">{fieldType.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* Footer */}
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowFieldSelector(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StepEditor;
