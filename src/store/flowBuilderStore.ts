import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { Flow, FlowStep, FormField, FlowBuilderState, CreateFlowRequest, ProductType, Country, FlowStartConfig } from '../types/flow';
import { v4 as uuidv4 } from 'uuid';
import { flowPersistence } from '../utils/persistence';

// Mock data generator for initial state
const generateMockFlow = (productType: ProductType, country: Country): Flow => {
  const stepId1 = uuidv4();
  const stepId2 = uuidv4();
  const stepId3 = uuidv4();

  return {
    id: uuidv4(),
    name: `${productType.replace('_', ' ')} Flow - ${country}`,
    description: `User acquisition flow for ${productType} in ${country}`,
    productType,
    country,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: 'admin',
    currentVersionId: uuidv4(),
    versions: [],
    estimatedCompletionTime: 5,
    steps: [
      {
        id: stepId1,
        name: 'Personal Information',
        title: 'Tell us about yourself',
        description: 'We need some basic information to get started.',
        order: 1,
        isStartStep: true,
        nextStepId: stepId2,
        fields: [
          {
            id: uuidv4(),
            name: 'fullName',
            label: 'Full Name',
            type: 'text',
            placeholder: 'Enter your full name',
            required: true,
            validations: [
              { type: 'required', message: 'Full name is required' },
              { type: 'minLength', value: 2, message: 'Name must be at least 2 characters' }
            ]
          },
          {
            id: uuidv4(),
            name: 'email',
            label: 'Email Address',
            type: 'email',
            placeholder: 'your@email.com',
            required: true,
            validations: [
              { type: 'required', message: 'Email is required' },
              { type: 'email', message: 'Please enter a valid email address' }
            ]
          }
        ],
        conditionalLogic: [],
        communications: []
      },
      {
        id: stepId2,
        name: 'Contact Information',
        title: 'How can we reach you?',
        description: 'Please provide your contact details.',
        order: 2,
        nextStepId: stepId3,
        fields: [
          {
            id: uuidv4(),
            name: 'phone',
            label: 'Phone Number',
            type: 'phone',
            placeholder: 'Enter your phone number',
            required: true,
            validations: [
              { type: 'required', message: 'Phone number is required' },
              { type: 'phone', message: 'Please enter a valid phone number' }
            ]
          },
          {
            id: uuidv4(),
            name: 'income',
            label: 'Monthly Income',
            type: 'number',
            placeholder: 'Enter your monthly income',
            required: false,
            validations: [
              { type: 'min', value: 0, message: 'Income must be positive' }
            ]
          }
        ],
        conditionalLogic: [],
        communications: []
      },
      {
        id: stepId3,
        name: 'Confirmation',
        title: 'Review your information',
        description: 'Please review and confirm your details.',
        order: 3,
        isEndStep: true,
        fields: [],
        conditionalLogic: [],
        communications: [
          {
            id: uuidv4(),
            type: 'email',
            trigger: 'step_completed',
            template: 'Welcome email template',
            subject: 'Welcome to Nubank!',
            enabled: true
          }
        ]
      }
    ],
    tags: ['acquisition', productType, country]
  };
};

// Generate some mock flows for development
const mockFlows: Flow[] = [
  generateMockFlow('credit_card', 'BR'),
  generateMockFlow('account', 'BR'),
  generateMockFlow('loan', 'MX'),
  generateMockFlow('crypto', 'CO')
];

// Load persisted flows or use mocks as fallback
const getInitialFlows = (): Flow[] => {
  const persistedFlows = flowPersistence.loadFlows();
  
  // If no persisted flows, use mocks and save them for development
  if (persistedFlows.length === 0) {
    console.log('No persisted flows found. Using mock data for development.');
    flowPersistence.saveFlows(mockFlows);
    return mockFlows;
  }
  
  console.log(`Loaded ${persistedFlows.length} flows from localStorage`);
  return persistedFlows;
};

interface FlowBuilderActions {
  // Flow management
  loadFlows: () => void;
  createFlow: (request: CreateFlowRequest) => Flow;
  updateFlow: (flow: Flow) => void;
  deleteFlow: (flowId: string) => void;
  duplicateFlow: (flowId: string) => Flow;
  
  // Flow start configuration
  updateStartConfig: (flowId: string, startConfig: FlowStartConfig) => void;
  
  // Flow selection
  selectFlow: (flow: Flow | null) => void;
  selectStep: (step: FlowStep | null) => void;
  selectField: (field: FormField | null) => void;
  
  // Step management
  addStep: (flowId: string, step: Omit<FlowStep, 'id'>) => FlowStep;
  updateStep: (flowId: string, step: FlowStep) => void;
  deleteStep: (flowId: string, stepId: string) => void;
  reorderSteps: (flowId: string, steps: FlowStep[]) => void;
  
  // Field management
  addField: (flowId: string, stepId: string, field: Omit<FormField, 'id'>) => FormField;
  updateField: (flowId: string, stepId: string, field: FormField) => void;
  deleteField: (flowId: string, stepId: string, fieldId: string) => void;
  reorderFields: (flowId: string, stepId: string, fields: FormField[]) => void;
  
  // UI state
  setPreviewMode: (enabled: boolean) => void;
  setError: (error: string | null) => void;
  setDirty: (dirty: boolean) => void;
  setSaving: (saving: boolean) => void;
  
  // Auto-save
  saveFlow: (flow: Flow) => Promise<void>;
}

export const useFlowBuilderStore = create<FlowBuilderState & FlowBuilderActions>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    flows: getInitialFlows(),
    selectedFlow: null,
    selectedStep: null,
    selectedField: null,
    isDirty: false,
    isSaving: false,
    previewMode: false,
    error: null,

    // Actions
    loadFlows: () => {
      const flows = flowPersistence.loadFlows();
      set({ flows });
    },

    createFlow: (request: CreateFlowRequest) => {
      const newFlow: Flow = {
        ...request,
        id: uuidv4(),
        steps: request.steps?.map(step => ({ ...step, id: uuidv4() })) || [],
        versions: [],
        currentVersionId: uuidv4(),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'admin',
        tags: [request.productType, request.country]
      };

      const newFlows = [...get().flows, newFlow];
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: newFlow,
        isDirty: false
      }));

      console.log('Created and saved new flow:', newFlow.name);
      return newFlow;
    },

    updateFlow: (updatedFlow: Flow) => {
      const updatedFlowWithTimestamp = { ...updatedFlow, updatedAt: new Date() };
      const newFlows = get().flows.map(flow => 
        flow.id === updatedFlow.id ? updatedFlowWithTimestamp : flow
      );
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: state.selectedFlow?.id === updatedFlow.id ? updatedFlowWithTimestamp : state.selectedFlow,
        isDirty: true
      }));
    },

    deleteFlow: (flowId: string) => {
      const newFlows = get().flows.filter(flow => flow.id !== flowId);
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: state.selectedFlow?.id === flowId ? null : state.selectedFlow
      }));

      console.log('Deleted flow:', flowId);
    },

    duplicateFlow: (flowId: string) => {
      const { flows } = get();
      const originalFlow = flows.find(flow => flow.id === flowId);
      
      if (!originalFlow) {
        throw new Error(`Flow with ID ${flowId} not found`);
      }

      const duplicatedFlow: Flow = {
        ...originalFlow,
        id: uuidv4(),
        name: `${originalFlow.name} (Copy)`,
        createdAt: new Date(),
        updatedAt: new Date(),
        currentVersionId: uuidv4(),
        steps: originalFlow.steps.map(step => ({
          ...step,
          id: uuidv4(),
          fields: step.fields.map(field => ({ ...field, id: uuidv4() }))
        }))
      };

      const newFlows = [...flows, duplicatedFlow];
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows
      }));

      console.log('Duplicated flow:', duplicatedFlow.name);
      return duplicatedFlow;
    },

    updateStartConfig: (flowId: string, startConfig: FlowStartConfig) => {
      const newFlows = get().flows.map(flow => 
        flow.id === flowId 
          ? { ...flow, startConfig, updatedAt: new Date() }
          : flow
      );
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: state.selectedFlow?.id === flowId 
          ? { ...state.selectedFlow, startConfig }
          : state.selectedFlow,
        isDirty: true
      }));

      console.log('Updated flow start config for flow:', flowId);
    },

    selectFlow: (flow: Flow | null) => {
      set({ 
        selectedFlow: flow, 
        selectedStep: null, 
        selectedField: null,
        previewMode: false 
      });
    },

    selectStep: (step: FlowStep | null) => {
      set({ selectedStep: step, selectedField: null });
    },

    selectField: (field: FormField | null) => {
      set({ selectedField: field });
    },

    addStep: (flowId: string, stepData: Omit<FlowStep, 'id'>) => {
      const newStep: FlowStep = {
        ...stepData,
        id: uuidv4(),
        fields: stepData.fields.map(field => ({ ...field, id: uuidv4() }))
      };

      const newFlows = get().flows.map(flow => 
        flow.id === flowId 
          ? { ...flow, steps: [...flow.steps, newStep], updatedAt: new Date() }
          : flow
      );
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: state.selectedFlow?.id === flowId 
          ? { ...state.selectedFlow, steps: [...state.selectedFlow.steps, newStep] }
          : state.selectedFlow,
        isDirty: true
      }));

      return newStep;
    },

    updateStep: (flowId: string, updatedStep: FlowStep) => {
      const newFlows = get().flows.map(flow => 
        flow.id === flowId 
          ? { 
              ...flow, 
              steps: flow.steps.map(step => 
                step.id === updatedStep.id ? updatedStep : step
              ),
              updatedAt: new Date()
            }
          : flow
      );
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: state.selectedFlow?.id === flowId 
          ? {
              ...state.selectedFlow,
              steps: state.selectedFlow.steps.map(step => 
                step.id === updatedStep.id ? updatedStep : step
              )
            }
          : state.selectedFlow,
        selectedStep: state.selectedStep?.id === updatedStep.id ? updatedStep : state.selectedStep,
        isDirty: true
      }));
    },

    deleteStep: (flowId: string, stepId: string) => {
      const newFlows = get().flows.map(flow => 
        flow.id === flowId 
          ? { 
              ...flow, 
              steps: flow.steps.filter(step => step.id !== stepId),
              updatedAt: new Date()
            }
          : flow
      );
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: state.selectedFlow?.id === flowId 
          ? {
              ...state.selectedFlow,
              steps: state.selectedFlow.steps.filter(step => step.id !== stepId)
            }
          : state.selectedFlow,
        selectedStep: state.selectedStep?.id === stepId ? null : state.selectedStep,
        isDirty: true
      }));
    },

    reorderSteps: (flowId: string, steps: FlowStep[]) => {
      const reorderedSteps = steps.map((step, index) => ({
        ...step,
        order: index + 1
      }));

      const newFlows = get().flows.map(flow => 
        flow.id === flowId 
          ? { ...flow, steps: reorderedSteps, updatedAt: new Date() }
          : flow
      );
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: state.selectedFlow?.id === flowId 
          ? { ...state.selectedFlow, steps: reorderedSteps }
          : state.selectedFlow,
        isDirty: true
      }));
    },

    addField: (flowId: string, stepId: string, fieldData: Omit<FormField, 'id'>) => {
      const newField: FormField = {
        ...fieldData,
        id: uuidv4()
      };

      const newFlows = get().flows.map(flow => 
        flow.id === flowId 
          ? { 
              ...flow, 
              steps: flow.steps.map(step => 
                step.id === stepId 
                  ? { ...step, fields: [...step.fields, newField] }
                  : step
              ),
              updatedAt: new Date()
            }
          : flow
      );
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: state.selectedFlow?.id === flowId 
          ? {
              ...state.selectedFlow,
              steps: state.selectedFlow.steps.map(step => 
                step.id === stepId 
                  ? { ...step, fields: [...step.fields, newField] }
                  : step
              )
            }
          : state.selectedFlow,
        isDirty: true
      }));

      return newField;
    },

    updateField: (flowId: string, stepId: string, updatedField: FormField) => {
      const newFlows = get().flows.map(flow => 
        flow.id === flowId 
          ? { 
              ...flow, 
              steps: flow.steps.map(step => 
                step.id === stepId 
                  ? { 
                      ...step, 
                      fields: step.fields.map(field => 
                        field.id === updatedField.id ? updatedField : field
                      )
                    }
                  : step
              ),
              updatedAt: new Date()
            }
          : flow
      );
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: state.selectedFlow?.id === flowId 
          ? {
              ...state.selectedFlow,
              steps: state.selectedFlow.steps.map(step => 
                step.id === stepId 
                  ? { 
                      ...step, 
                      fields: step.fields.map(field => 
                        field.id === updatedField.id ? updatedField : field
                      )
                    }
                  : step
              )
            }
          : state.selectedFlow,
        selectedField: state.selectedField?.id === updatedField.id ? updatedField : state.selectedField,
        isDirty: true
      }));
    },

    deleteField: (flowId: string, stepId: string, fieldId: string) => {
      const newFlows = get().flows.map(flow => 
        flow.id === flowId 
          ? { 
              ...flow, 
              steps: flow.steps.map(step => 
                step.id === stepId 
                  ? { ...step, fields: step.fields.filter(field => field.id !== fieldId) }
                  : step
              ),
              updatedAt: new Date()
            }
          : flow
      );
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: state.selectedFlow?.id === flowId 
          ? {
              ...state.selectedFlow,
              steps: state.selectedFlow.steps.map(step => 
                step.id === stepId 
                  ? { ...step, fields: step.fields.filter(field => field.id !== fieldId) }
                  : step
              )
            }
          : state.selectedFlow,
        selectedField: state.selectedField?.id === fieldId ? null : state.selectedField,
        isDirty: true
      }));
    },

    reorderFields: (flowId: string, stepId: string, fields: FormField[]) => {
      const newFlows = get().flows.map(flow => 
        flow.id === flowId 
          ? { 
              ...flow, 
              steps: flow.steps.map(step => 
                step.id === stepId ? { ...step, fields } : step
              ),
              updatedAt: new Date()
            }
          : flow
      );
      
      // Persist to localStorage
      flowPersistence.saveFlows(newFlows);

      set(state => ({
        flows: newFlows,
        selectedFlow: state.selectedFlow?.id === flowId 
          ? {
              ...state.selectedFlow,
              steps: state.selectedFlow.steps.map(step => 
                step.id === stepId ? { ...step, fields } : step
              )
            }
          : state.selectedFlow,
        isDirty: true
      }));
    },

    setPreviewMode: (enabled: boolean) => {
      set({ previewMode: enabled });
    },

    setError: (error: string | null) => {
      set({ error });
    },

    setDirty: (dirty: boolean) => {
      set({ isDirty: dirty });
    },

    setSaving: (saving: boolean) => {
      set({ isSaving: saving });
    },

    saveFlow: async (flow: Flow) => {
      const { setSaving, setError, setDirty } = get();
      
      try {
        setSaving(true);
        setError(null);
        
        // Save to localStorage immediately (no simulation needed for MVP)
        const success = flowPersistence.saveFlow(flow);
        
        if (!success) {
          throw new Error('Failed to save flow to localStorage');
        }
        
        console.log('Auto-saved flow:', flow.name);
        setDirty(false);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to save flow');
        console.error('Error saving flow:', error);
      } finally {
        setSaving(false);
      }
    }
  }))
);

// Auto-save functionality
let autoSaveTimeout: NodeJS.Timeout;

useFlowBuilderStore.subscribe(
  (state) => ({ isDirty: state.isDirty, selectedFlow: state.selectedFlow }),
  ({ isDirty, selectedFlow }) => {
    if (isDirty && selectedFlow) {
      clearTimeout(autoSaveTimeout);
      autoSaveTimeout = setTimeout(() => {
        useFlowBuilderStore.getState().saveFlow(selectedFlow);
      }, 2000); // Auto-save after 2 seconds of inactivity
    }
  }
);
