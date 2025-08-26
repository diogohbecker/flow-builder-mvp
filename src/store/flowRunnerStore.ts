import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import { Flow, FlowStep, FlowProgress, FormSubmission, NavigationState, FlowState, FormField, ConditionalLogic } from '../types/flow';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'nubank-flow-progress';
const PROGRESS_EXPIRY_DAYS = 15;

interface FlowRunnerActions {
  // Flow loading
  loadFlow: (flowId: string) => Promise<void>;
  setCurrentFlow: (flow: Flow) => void;
  
  // Navigation
  goToStep: (stepId: string) => void;
  goToNextStep: () => void;
  goToPreviousStep: () => void;
  goToFirstStep: () => void;
  
  // Form handling
  updateFormData: (fieldName: string, value: any) => void;
  submitStep: (submission: FormSubmission) => Promise<boolean>;
  validateCurrentStep: () => boolean;
  
  // Progress management
  saveProgress: () => void;
  loadProgress: (userId: string, flowId: string) => FlowProgress | null;
  clearProgress: () => void;
  
  // Utilities
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Conditional logic
  evaluateConditionalLogic: (step: FlowStep) => string | null; // Returns next step ID or null
  
  // Analytics (placeholder for future implementation)
  trackStepEntry: (stepId: string) => void;
  trackStepCompletion: (stepId: string, timeSpent: number) => void;
  trackFlowAbandonment: (stepId: string) => void;
}

// Helper functions for conditional logic evaluation
const evaluateCondition = (logic: ConditionalLogic, formData: Record<string, any>): boolean => {
  const fieldValue = formData[logic.field];
  
  switch (logic.operator) {
    case 'equals':
      return fieldValue === logic.value;
    case 'not_equals':
      return fieldValue !== logic.value;
    case 'greater_than':
      return Number(fieldValue) > Number(logic.value);
    case 'less_than':
      return Number(fieldValue) < Number(logic.value);
    case 'contains':
      return String(fieldValue).toLowerCase().includes(String(logic.value).toLowerCase());
    case 'not_contains':
      return !String(fieldValue).toLowerCase().includes(String(logic.value).toLowerCase());
    default:
      return false;
  }
};

const validateField = (field: FormField, value: any): string[] => {
  const errors: string[] = [];
  
  for (const validation of field.validations) {
    switch (validation.type) {
      case 'required':
        if (!value || (typeof value === 'string' && value.trim() === '')) {
          errors.push(validation.message);
        }
        break;
      case 'minLength':
        if (value && String(value).length < Number(validation.value)) {
          errors.push(validation.message);
        }
        break;
      case 'maxLength':
        if (value && String(value).length > Number(validation.value)) {
          errors.push(validation.message);
        }
        break;
      case 'min':
        if (value && Number(value) < Number(validation.value)) {
          errors.push(validation.message);
        }
        break;
      case 'max':
        if (value && Number(value) > Number(validation.value)) {
          errors.push(validation.message);
        }
        break;
      case 'email':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
          errors.push(validation.message);
        }
        break;
      case 'phone':
        if (value && !/^\+?[\d\s\-()]+$/.test(String(value))) {
          errors.push(validation.message);
        }
        break;
      case 'pattern':
        if (value && validation.value && !new RegExp(String(validation.value)).test(String(value))) {
          errors.push(validation.message);
        }
        break;
    }
  }
  
  return errors;
};

const calculateNavigationState = (
  currentFlow: Flow | null, 
  currentStepId: string, 
  completedSteps: string[]
): NavigationState => {
  if (!currentFlow) {
    return {
      currentStepId,
      canGoBack: false,
      canGoForward: false,
      totalSteps: 0,
      currentStepIndex: 0,
      completionPercentage: 0
    };
  }

  const sortedSteps = [...currentFlow.steps].sort((a, b) => a.order - b.order);
  const currentStepIndex = sortedSteps.findIndex(step => step.id === currentStepId);
  const totalSteps = sortedSteps.length;
  const completionPercentage = Math.round((completedSteps.length / totalSteps) * 100);

  return {
    currentStepId,
    canGoBack: currentStepIndex > 0,
    canGoForward: currentStepIndex < totalSteps - 1,
    totalSteps,
    currentStepIndex: currentStepIndex + 1, // 1-indexed for display
    completionPercentage
  };
};

export const useFlowRunnerStore = create<FlowState & FlowRunnerActions>()(
  subscribeWithSelector(
    persist(
    (set, get) => ({
      // Initial state
      currentFlow: null,
      flows: [],
      currentProgress: null,
      formData: {},
      navigationState: {
        currentStepId: '',
        canGoBack: false,
        canGoForward: false,
        totalSteps: 0,
        currentStepIndex: 0,
        completionPercentage: 0
      },
      isLoading: false,
      error: null,

      // Actions
      loadFlow: async (flowId: string) => {
        const { setLoading, setError } = get();
        
        try {
          setLoading(true);
          setError(null);
          
          // In a real app, this would fetch from an API
          // For now, we'll mock it
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Mock flow data - in reality this would come from an API
          const mockFlow: Flow = {
            id: flowId,
            name: 'Credit Card Application',
            description: 'Apply for a Nubank credit card',
            productType: 'credit_card',
            country: 'BR',
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: 'admin',
            currentVersionId: uuidv4(),
            versions: [],
            steps: [], // This would be populated from the API
            tags: ['credit_card', 'BR']
          };
          
          set({ currentFlow: mockFlow });
          
          // Set up initial navigation
          if (mockFlow.steps.length > 0) {
            const firstStep = mockFlow.steps.find(step => step.isStartStep) || mockFlow.steps[0];
            get().goToStep(firstStep.id);
          }
          
        } catch (error) {
          setError(error instanceof Error ? error.message : 'Failed to load flow');
        } finally {
          setLoading(false);
        }
      },

      setCurrentFlow: (flow: Flow) => {
        set({ currentFlow: flow });
        
        if (flow.steps.length > 0) {
          const firstStep = flow.steps.find(step => step.isStartStep) || flow.steps[0];
          get().goToStep(firstStep.id);
        }
      },

      goToStep: (stepId: string) => {
        const { currentFlow, currentProgress } = get();
        
        if (!currentFlow) return;
        
        const step = currentFlow.steps.find(s => s.id === stepId);
        if (!step) return;

        const navigationState = calculateNavigationState(
          currentFlow, 
          stepId, 
          currentProgress?.completedSteps || []
        );

        set({ 
          navigationState,
          currentProgress: currentProgress ? { 
            ...currentProgress, 
            currentStepId: stepId,
            lastUpdatedAt: new Date()
          } : null 
        });

        get().trackStepEntry(stepId);
      },

      goToNextStep: () => {
        const { currentFlow, navigationState, evaluateConditionalLogic } = get();
        
        if (!currentFlow || !navigationState.canGoForward) return;
        
        const currentStep = currentFlow.steps.find(step => step.id === navigationState.currentStepId);
        if (!currentStep) return;

        // Check for conditional logic
        const nextStepId = evaluateConditionalLogic(currentStep);
        
        if (nextStepId) {
          get().goToStep(nextStepId);
        } else if (currentStep.nextStepId) {
          get().goToStep(currentStep.nextStepId);
        } else {
          // Go to next step in order
          const sortedSteps = [...currentFlow.steps].sort((a, b) => a.order - b.order);
          const currentIndex = sortedSteps.findIndex(step => step.id === navigationState.currentStepId);
          
          if (currentIndex < sortedSteps.length - 1) {
            get().goToStep(sortedSteps[currentIndex + 1].id);
          }
        }
      },

      goToPreviousStep: () => {
        const { currentFlow, navigationState } = get();
        
        if (!currentFlow || !navigationState.canGoBack) return;
        
        const sortedSteps = [...currentFlow.steps].sort((a, b) => a.order - b.order);
        const currentIndex = sortedSteps.findIndex(step => step.id === navigationState.currentStepId);
        
        if (currentIndex > 0) {
          get().goToStep(sortedSteps[currentIndex - 1].id);
        }
      },

      goToFirstStep: () => {
        const { currentFlow } = get();
        
        if (!currentFlow || currentFlow.steps.length === 0) return;
        
        const firstStep = currentFlow.steps.find(step => step.isStartStep) || 
                         [...currentFlow.steps].sort((a, b) => a.order - b.order)[0];
        
        get().goToStep(firstStep.id);
      },

      updateFormData: (fieldName: string, value: any) => {
        set(state => ({
          formData: {
            ...state.formData,
            [fieldName]: value
          }
        }));

        // Auto-save progress
        setTimeout(() => {
          get().saveProgress();
        }, 500);
      },

      submitStep: async (submission: FormSubmission) => {
        const { currentFlow, navigationState, formData } = get();
        
        if (!currentFlow) return false;
        
        const currentStep = currentFlow.steps.find(step => step.id === navigationState.currentStepId);
        if (!currentStep) return false;

        // Validate all fields in the current step
        const errors: Record<string, string[]> = {};
        let hasErrors = false;

        for (const field of currentStep.fields) {
          const fieldErrors = validateField(field, formData[field.name]);
          if (fieldErrors.length > 0) {
            errors[field.name] = fieldErrors;
            hasErrors = true;
          }
        }

        if (hasErrors) {
          set(state => ({
            error: 'Please fix the validation errors before continuing'
          }));
          return false;
        }

        // Save progress and mark step as completed
        const { currentProgress } = get();
        const completedSteps = currentProgress?.completedSteps || [];
        
        if (!completedSteps.includes(navigationState.currentStepId)) {
          completedSteps.push(navigationState.currentStepId);
        }

        set(state => ({
          currentProgress: {
            ...state.currentProgress!,
            completedSteps,
            formData: { ...state.formData, ...submission.fieldValues },
            lastUpdatedAt: new Date()
          },
          formData: { ...state.formData, ...submission.fieldValues },
          error: null
        }));

        get().saveProgress();
        get().trackStepCompletion(navigationState.currentStepId, 0); // TODO: Calculate actual time spent

        return true;
      },

      validateCurrentStep: () => {
        const { currentFlow, navigationState, formData } = get();
        
        if (!currentFlow) return false;
        
        const currentStep = currentFlow.steps.find(step => step.id === navigationState.currentStepId);
        if (!currentStep) return false;

        for (const field of currentStep.fields) {
          const fieldErrors = validateField(field, formData[field.name]);
          if (fieldErrors.length > 0) {
            return false;
          }
        }

        return true;
      },

      saveProgress: () => {
        const { currentProgress } = get();
        
        if (!currentProgress) return;

        // Save to localStorage
        const progressKey = `${STORAGE_KEY}-${currentProgress.userId}-${currentProgress.flowId}`;
        localStorage.setItem(progressKey, JSON.stringify({
          ...currentProgress,
          lastUpdatedAt: new Date().toISOString()
        }));
      },

      loadProgress: (userId: string, flowId: string) => {
        const progressKey = `${STORAGE_KEY}-${userId}-${flowId}`;
        const stored = localStorage.getItem(progressKey);
        
        if (!stored) return null;

        try {
          const progress: FlowProgress = JSON.parse(stored);
          
          // Check if progress has expired (15 days)
          const expiryDate = new Date(progress.expiresAt);
          if (new Date() > expiryDate) {
            localStorage.removeItem(progressKey);
            return null;
          }

          // Convert date strings back to Date objects
          progress.startedAt = new Date(progress.startedAt);
          progress.lastUpdatedAt = new Date(progress.lastUpdatedAt);
          progress.expiresAt = new Date(progress.expiresAt);
          if (progress.completedAt) {
            progress.completedAt = new Date(progress.completedAt);
          }

          set({ 
            currentProgress: progress,
            formData: progress.formData
          });

          return progress;
        } catch (error) {
          console.error('Failed to load progress:', error);
          localStorage.removeItem(progressKey);
          return null;
        }
      },

      clearProgress: () => {
        const { currentProgress } = get();
        
        if (currentProgress) {
          const progressKey = `${STORAGE_KEY}-${currentProgress.userId}-${currentProgress.flowId}`;
          localStorage.removeItem(progressKey);
        }

        set({
          currentProgress: null,
          formData: {},
          navigationState: {
            currentStepId: '',
            canGoBack: false,
            canGoForward: false,
            totalSteps: 0,
            currentStepIndex: 0,
            completionPercentage: 0
          }
        });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setError: (error: string | null) => {
        set({ error });
      },

      evaluateConditionalLogic: (step: FlowStep) => {
        const { formData } = get();
        
        for (const logic of step.conditionalLogic) {
          if (evaluateCondition(logic, formData)) {
            if (logic.action === 'goto_step' && logic.targetStepId) {
              return logic.targetStepId;
            }
          }
        }
        
        return null;
      },

      trackStepEntry: (stepId: string) => {
        // Placeholder for analytics tracking
        console.log('Step entered:', stepId);
      },

      trackStepCompletion: (stepId: string, timeSpent: number) => {
        // Placeholder for analytics tracking
        console.log('Step completed:', stepId, 'Time spent:', timeSpent);
      },

      trackFlowAbandonment: (stepId: string) => {
        // Placeholder for analytics tracking
        console.log('Flow abandoned at step:', stepId);
      }
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({ 
        currentProgress: state.currentProgress,
        formData: state.formData
      })
    }
    )
  )
);

// Initialize progress when flow changes
useFlowRunnerStore.subscribe(
  (state) => state.currentFlow,
  (currentFlow: Flow | null) => {
    if (currentFlow) {
      const state = useFlowRunnerStore.getState();
      
      // Create new progress if none exists
      if (!state.currentProgress) {
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + PROGRESS_EXPIRY_DAYS);
        
        const newProgress: FlowProgress = {
          flowId: currentFlow.id,
          userId: 'demo-user', // In a real app, this would come from auth
          currentStepId: '',
          completedSteps: [],
          formData: {},
          startedAt: new Date(),
          lastUpdatedAt: new Date(),
          expiresAt: expiryDate,
          completed: false
        };

        useFlowRunnerStore.setState({ currentProgress: newProgress });
      }
    }
  }
);
