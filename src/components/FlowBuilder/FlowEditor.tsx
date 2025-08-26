import React, { useState } from 'react';
import { useFlowBuilderStore } from '../../store/flowBuilderStore';
import { useUserPreferences } from '../../hooks/useUserPreferences';
import { FlowStep, FlowStartConfig as FlowStartConfigType, FlowTrigger } from '../../types/flow';
import { 
  Plus, 
  Eye, 
  Trash2,
  GripVertical,
  Edit3,
  Home,
  ArrowRight,
  CreditCard,
  Wallet,
  PiggyBank,
  Zap,
  MapPin,
  X,
  Settings
} from 'lucide-react';
import StepEditor from '../FlowBuilder/StepEditor';
import FlowStartConfig from '../FlowBuilder/FlowStartConfig';
import FlowSettings from '../FlowBuilder/FlowSettings';
import TriggerConfigEditor from '../FlowBuilder/TriggerConfigEditor';
import { generateStepName, generateStepTitle, generateStepDescription } from '../../utils/brazilianFieldTemplates';
import { ProductType, Country } from '../../types/flow';

// Country configurations with flags and labels
const countryConfig = {
  BR: { 
    label: 'Brazil', 
    flag: '🇧🇷', 
    bgColor: 'bg-green-100', 
    textColor: 'text-green-700',
    borderColor: 'border-green-200'
  },
  CO: { 
    label: 'Colombia', 
    flag: '🇨🇴', 
    bgColor: 'bg-yellow-100', 
    textColor: 'text-yellow-700',
    borderColor: 'border-yellow-200'
  },
  MX: { 
    label: 'Mexico', 
    flag: '🇲🇽', 
    bgColor: 'bg-red-100', 
    textColor: 'text-red-700',
    borderColor: 'border-red-200'
  }
};

// Product type configurations with icons and colors
const productTypeConfig = {
  credit_card: { 
    label: 'Credit Card', 
    icon: CreditCard, 
    bgColor: 'bg-blue-100', 
    textColor: 'text-blue-700',
    borderColor: 'border-blue-200'
  },
  account: { 
    label: 'Account', 
    icon: Wallet, 
    bgColor: 'bg-purple-100', 
    textColor: 'text-purple-700',
    borderColor: 'border-purple-200'
  },
  loan: { 
    label: 'Loan', 
    icon: PiggyBank, 
    bgColor: 'bg-orange-100', 
    textColor: 'text-orange-700',
    borderColor: 'border-orange-200'
  },
  crypto: { 
    label: 'Crypto', 
    icon: Zap, 
    bgColor: 'bg-indigo-100', 
    textColor: 'text-indigo-700',
    borderColor: 'border-indigo-200'
  }
};

const FlowEditor: React.FC = () => {
  const { 
    selectedFlow, 
    selectedStep, 
    selectStep, 
    addStep, 
    deleteStep, 
    reorderSteps,
    setPreviewMode,
    updateStartConfig,
    isDirty,
    isSaving
  } = useFlowBuilderStore();

    const { 
    preferences
  } = useUserPreferences();


  const [draggedStep, setDraggedStep] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedTrigger, setSelectedTrigger] = useState<FlowTrigger | null>(null);

  if (!selectedFlow) return null;

  const sortedSteps = [...selectedFlow.steps].sort((a, b) => a.order - b.order);

  const handleAddStep = () => {
    const newStepOrder = Math.max(...selectedFlow.steps.map(s => s.order), 0) + 1;
    const stepName = generateStepName(newStepOrder, selectedFlow.steps);
    const newStep = {
      name: stepName,
      title: generateStepTitle(stepName),
      description: generateStepDescription(stepName),
      order: newStepOrder,
      fields: [],
      conditionalLogic: [],
      communications: []
    };

    const createdStep = addStep(selectedFlow.id, newStep);
    selectStep(createdStep);
  };

  const handleDeleteStep = (step: FlowStep) => {
    if (window.confirm(`Are you sure you want to delete "${step.name}"?`)) {
      deleteStep(selectedFlow.id, step.id);
      if (selectedStep?.id === step.id) {
        selectStep(null);
      }
    }
  };

  const handleStartConfigUpdate = (startConfig: FlowStartConfigType) => {
    if (selectedFlow) {
      updateStartConfig(selectedFlow.id, startConfig);
    }
  };

  const handleTriggerSelect = (trigger: FlowTrigger | null) => {
    setSelectedTrigger(trigger);
    // Clear step selection when selecting a trigger
    if (trigger) {
      selectStep(null);
    }
  };

  const handleTriggerUpdate = (triggerSettings: any) => {
    if (selectedTrigger && selectedFlow) {
      const updatedTriggers = selectedFlow.startConfig?.triggers.map(trigger =>
        trigger.id === selectedTrigger.id
          ? { ...trigger, settings: triggerSettings }
          : trigger
      ) || [];
      
      const updatedStartConfig = {
        ...selectedFlow.startConfig,
        triggers: updatedTriggers
      } as FlowStartConfigType;
      
      updateStartConfig(selectedFlow.id, updatedStartConfig);
      
      // Update the local selected trigger with new settings
      setSelectedTrigger({ ...selectedTrigger, settings: triggerSettings });
    }
  };

  const handleDragStart = (e: React.DragEvent, stepId: string) => {
    setDraggedStep(stepId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, targetStepId: string, targetIndex: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    if (!draggedStep || draggedStep === targetStepId) {
      setDragOverIndex(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;
    const mouseY = e.clientY;
    
    // Determine if we should insert before or after the target
    const insertIndex = mouseY < midY ? targetIndex : targetIndex + 1;
    setDragOverIndex(insertIndex);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Only clear if we're leaving the entire steps container
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverIndex(null);
    }
  };

  const handleDragEnd = () => {
    setDraggedStep(null);
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, targetStepId: string) => {
    e.preventDefault();
    
    if (!draggedStep || draggedStep === targetStepId) {
      setDraggedStep(null);
      setDragOverIndex(null);
      return;
    }

    const draggedIndex = sortedSteps.findIndex(s => s.id === draggedStep);
    const targetIndex = sortedSteps.findIndex(s => s.id === targetStepId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedStep(null);
      setDragOverIndex(null);
      return;
    }

    // Use the drop index if available, otherwise use target index
    let dropIndex = dragOverIndex !== null ? dragOverIndex : targetIndex;
    
    // Adjust for removing the dragged item first
    if (dropIndex > draggedIndex) {
      dropIndex -= 1;
    }

    // Reorder steps
    const newSteps = [...sortedSteps];
    const [removed] = newSteps.splice(draggedIndex, 1);
    newSteps.splice(dropIndex, 0, removed);

    // Update order numbers
    const reorderedSteps = newSteps.map((step, index) => ({
      ...step,
      order: index + 1
    }));

    reorderSteps(selectedFlow.id, reorderedSteps);
    setDraggedStep(null);
    setDragOverIndex(null);
  };

  return (
    <div className="flex flex-col h-full relative">


      {/* Breadcrumbs */}
      <div className="bg-white border-b border-gray-200 px-4 py-2">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Home className="w-4 h-4" />
          <span>Flow Builder</span>
          <ArrowRight className="w-3 h-3" />
          <span className="font-medium text-gray-900">
            {selectedFlow.name}
          </span>
          {selectedStep && (
            <>
              <ArrowRight className="w-3 h-3" />
              <span className="font-medium text-gray-900">
                {selectedStep.name}
              </span>
            </>
          )}
          {selectedTrigger && (
            <>
              <ArrowRight className="w-3 h-3" />
              <span className="font-medium text-gray-900">
                {selectedTrigger.name}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-full relative">
      {/* Step List Sidebar */}
      <div className="border-r flex flex-col w-full xs:w-88 lg:w-72 xl:w-80 border-gray-200 bg-gray-50 relative">
        <div className="flex flex-col h-full">
          <>
            {/* Header */}
            <div className="p-4 bg-white border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-gray-900 truncate mb-2">
                    {selectedFlow.name}
                  </h2>
                  
                  {/* Aesthetic Labels */}
                  <div className="flex items-center flex-wrap gap-2 mb-2">
                    {/* Country Label */}
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${
                      countryConfig[selectedFlow.country]?.bgColor
                    } ${
                      countryConfig[selectedFlow.country]?.textColor
                    } ${
                      countryConfig[selectedFlow.country]?.borderColor
                    }`}>
                      <MapPin className="w-3 h-3" />
                      <span className="text-sm">{countryConfig[selectedFlow.country]?.flag}</span>
                      <span>{countryConfig[selectedFlow.country]?.label}</span>
                    </div>
                    
                    {/* Product Type Label */}
                    {(() => {
                      const ProductIcon = productTypeConfig[selectedFlow.productType]?.icon;
                      return (
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${
                          productTypeConfig[selectedFlow.productType]?.bgColor
                        } ${
                          productTypeConfig[selectedFlow.productType]?.textColor
                        } ${
                          productTypeConfig[selectedFlow.productType]?.borderColor
                        }`}>
                          {ProductIcon && <ProductIcon className="w-3 h-3" />}
                          <span>{productTypeConfig[selectedFlow.productType]?.label}</span>
                        </div>
                      );
                    })()}
                  </div>
                  
                  <p className="text-sm text-gray-500">
                    {selectedFlow.steps.length} steps
                  </p>
                </div>
                <div className="flex items-center space-x-2 lg:space-x-3">
                  <button
                    onClick={() => setShowSettings(true)}
                    className="p-2 rounded-lg transition-colors text-gray-500 hover:bg-gray-100"
                    title="Flow Settings"
                  >
                    <Settings className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Save Status */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm">
                  {isSaving ? (
                    <>
                      <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                      <span className="text-yellow-600">Saving...</span>
                    </>
                  ) : isDirty ? (
                    <>
                      <div className="w-2 h-2 bg-red-400 rounded-full" />
                      <span className="text-red-600">Unsaved changes</span>
                    </>
                  ) : (
                    <>
                      <div className="w-2 h-2 bg-green-400 rounded-full" />
                      <span className="text-green-600">Saved</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Flow Start Configuration */}
            <div className="px-2 py-1">
              <FlowStartConfig
                startConfig={selectedFlow.startConfig}
                onUpdate={handleStartConfigUpdate}
                onTriggerSelect={handleTriggerSelect}
                selectedTriggerId={selectedTrigger?.id || null}
              />
            </div>

            {/* Steps List */}
            <div 
              className="flex-1 overflow-y-auto p-2" 
              onDragLeave={handleDragLeave}
              onDragOver={(e) => {
                e.preventDefault();
                // Handle drop at end if no steps or mouse is at the bottom
                if (sortedSteps.length === 0 || e.currentTarget === e.target) {
                  setDragOverIndex(sortedSteps.length);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedStep && dragOverIndex !== null) {
                  const draggedIndex = sortedSteps.findIndex(s => s.id === draggedStep);
                  if (draggedIndex !== -1) {
                    let dropIndex = dragOverIndex;
                    if (dropIndex > draggedIndex) {
                      dropIndex -= 1;
                    }
                    
                    const newSteps = [...sortedSteps];
                    const [removed] = newSteps.splice(draggedIndex, 1);
                    newSteps.splice(dropIndex, 0, removed);
                    
                    const reorderedSteps = newSteps.map((step, index) => ({
                      ...step,
                      order: index + 1
                    }));
                    
                    reorderSteps(selectedFlow.id, reorderedSteps);
                  }
                }
                setDraggedStep(null);
                setDragOverIndex(null);
              }}
            >
          <div className="space-y-2">
            {/* Drop Zone Preview - For Empty List */}
            {sortedSteps.length === 0 && dragOverIndex === 0 && draggedStep && (
              <div className="h-3 bg-gradient-to-r from-nubank-purple/20 via-nubank-purple/40 to-nubank-purple/20 rounded-full mx-4 relative">
                <div className="absolute inset-0 bg-nubank-purple/30 rounded-full animate-pulse" />
                <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-nubank-purple rounded-full shadow-lg" />
                <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 text-xs text-white font-medium">1</div>
              </div>
            )}
            
            {sortedSteps.map((step, index) => (
              <React.Fragment key={step.id}>
                {/* Drop Zone Preview - Before Step */}
                {dragOverIndex === index && draggedStep && (
                  <div className="h-2 bg-gradient-to-r from-nubank-purple/20 via-nubank-purple/40 to-nubank-purple/20 rounded-full mx-4 relative">
                    <div className="absolute inset-0 bg-nubank-purple/30 rounded-full animate-pulse" />
                    <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-nubank-purple rounded-full shadow-lg" />
                  </div>
                )}
                
                <div
                  draggable
                  onDragStart={(e) => handleDragStart(e, step.id)}
                  onDragOver={(e) => handleDragOver(e, step.id, index)}
                  onDragEnd={handleDragEnd}
                  onDrop={(e) => handleDrop(e, step.id)}
                  className={`group p-3 rounded-lg border cursor-pointer transition-all ${
                    draggedStep === step.id 
                      ? 'opacity-50 scale-95 border-dashed border-nubank-purple/50'
                      : selectedStep?.id === step.id
                        ? 'border-nubank-purple bg-white shadow-sm'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                  }`}
                  onClick={() => selectStep(step)}
                >
                <div className="flex items-start space-x-3">
                  {/* Drag Handle */}
                  <div className="opacity-0 group-hover:opacity-100 pt-1">
                    <GripVertical className="w-4 h-4 text-gray-400" />
                  </div>

                  {/* Step Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs font-medium text-gray-500">
                        Step {step.order}
                      </span>
                      {step.isStartStep && (
                        <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
                          Start
                        </span>
                      )}
                      {step.isEndStep && (
                        <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                          End
                        </span>
                      )}
                    </div>
                    
                    <h3 className="font-medium text-gray-900 text-sm truncate mb-1">
                      {step.name}
                    </h3>
                    
                    <div className="text-xs text-gray-500 space-y-1">
                      <div>{step.fields.length} fields</div>
                      {step.conditionalLogic.length > 0 && (
                        <div className="text-nubank-purple">
                          {step.conditionalLogic.length} conditions
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="opacity-0 group-hover:opacity-100 flex space-x-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        selectStep(step);
                      }}
                      className="p-1 hover:bg-gray-200 rounded transition-colors"
                      title="Edit Step"
                    >
                      <Edit3 className="w-3 h-3 text-gray-500" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteStep(step);
                      }}
                      className="p-1 hover:bg-red-100 rounded transition-colors"
                      title="Delete Step"
                    >
                      <Trash2 className="w-3 h-3 text-red-500" />
                    </button>
                  </div>
                </div>
                </div>
                
                {/* Drop Zone Preview - After Last Step */}
                {dragOverIndex === sortedSteps.length && index === sortedSteps.length - 1 && draggedStep && (
                  <div className="h-2 bg-gradient-to-r from-nubank-purple/20 via-nubank-purple/40 to-nubank-purple/20 rounded-full mx-4 relative">
                    <div className="absolute inset-0 bg-nubank-purple/30 rounded-full animate-pulse" />
                    <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-nubank-purple rounded-full shadow-lg" />
                  </div>
                )}
              </React.Fragment>
            ))}

            {/* Add Step Button */}
            <button
              onClick={handleAddStep}
              className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-nubank-purple hover:text-nubank-purple transition-colors"
            >
              <Plus className="w-5 h-5 mx-auto mb-1" />
              <span className="text-sm font-medium">Add Step</span>
            </button>
            </div>
          </div>
          </>
        </div>
        

      </div>

      {/* Main Editor */}
      <div className="flex-1 flex flex-col">
        {selectedStep ? (
          <StepEditor />
        ) : selectedTrigger ? (
          <TriggerConfigEditor
            trigger={selectedTrigger}
            onUpdate={handleTriggerUpdate}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Edit3 className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nothing Selected</h3>
              <p className="text-gray-500 mb-4">
                Select a step or trigger from the sidebar to start editing, or create a new step.
              </p>
              <button
                onClick={handleAddStep}
                className="btn-primary flex items-center space-x-2 mx-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Step</span>
              </button>
            </div>
          </div>
        )}
      </div>

      </div>

      {/* Flow Settings Modal */}
      {showSettings && (
        <FlowSettings onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
};

export default FlowEditor;
