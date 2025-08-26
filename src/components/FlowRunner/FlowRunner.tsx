import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useFlowRunnerStore } from '../../store/flowRunnerStore';
import { useFlowBuilderStore } from '../../store/flowBuilderStore';
import { Flow, FlowStep } from '../../types/flow';
import { 
  ArrowRight, 
  Check, 
  AlertCircle,
  Clock,
  Target,
  ChevronLeft
} from 'lucide-react';
import StepRenderer from './StepRenderer';
import ProgressBar from './ProgressBar';

interface FlowRunnerProps {
  flow?: Flow;
  isPreview?: boolean;
  className?: string;
}

const FlowRunner: React.FC<FlowRunnerProps> = ({ 
  flow: propFlow, 
  isPreview = false, 
  className = '' 
}) => {
  const { flowId } = useParams<{ flowId: string }>();
  const { flows } = useFlowBuilderStore();
  
  const {
    currentFlow,
    navigationState,
    formData,
    isLoading,
    error,
    loadFlow,
    setCurrentFlow,
    goToNextStep,
    goToPreviousStep,
    goToFirstStep,
    updateFormData,
    submitStep,
    clearProgress
  } = useFlowRunnerStore();

  const [currentStepData, setCurrentStepData] = useState<FlowStep | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Use provided flow (for preview) or load from store/API
  const activeFlow = propFlow || currentFlow;

  useEffect(() => {
    if (propFlow) {
      setCurrentFlow(propFlow);
    } else if (flowId) {
      if (isPreview) {
        // In preview mode, try to find flow in builder store first
        const builderFlow = flows.find(f => f.id === flowId);
        if (builderFlow) {
          setCurrentFlow(builderFlow);
        } else {
          loadFlow(flowId);
        }
      } else {
        loadFlow(flowId);
      }
    }
  }, [propFlow, flowId, isPreview, flows, setCurrentFlow, loadFlow]);

  useEffect(() => {
    if (activeFlow && navigationState.currentStepId) {
      const step = activeFlow.steps.find(s => s.id === navigationState.currentStepId);
      setCurrentStepData(step || null);
    }
  }, [activeFlow, navigationState.currentStepId]);

  const handleFieldChange = (fieldName: string, value: any) => {
    updateFormData(fieldName, value);
    
    // Clear validation error for this field
    if (validationErrors[fieldName]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[fieldName];
        return newErrors;
      });
    }
  };

  const validateFields = (): boolean => {
    if (!currentStepData) return false;

    const errors: Record<string, string[]> = {};
    let hasErrors = false;

    for (const field of currentStepData.fields) {
      const value = formData[field.name];
      const fieldErrors: string[] = [];

      for (const validation of field.validations) {
        switch (validation.type) {
          case 'required':
            if (!value || (typeof value === 'string' && value.trim() === '')) {
              fieldErrors.push(validation.message);
            }
            break;
          case 'minLength':
            if (value && String(value).length < Number(validation.value)) {
              fieldErrors.push(validation.message);
            }
            break;
          case 'maxLength':
            if (value && String(value).length > Number(validation.value)) {
              fieldErrors.push(validation.message);
            }
            break;
          case 'email':
            if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
              fieldErrors.push(validation.message);
            }
            break;
          case 'phone':
            if (value && !/^\+?[\d\s\-()]+$/.test(String(value))) {
              fieldErrors.push(validation.message);
            }
            break;
          // Add more validation types as needed
        }
      }

      if (fieldErrors.length > 0) {
        errors[field.name] = fieldErrors;
        hasErrors = true;
      }
    }

    setValidationErrors(errors);
    return !hasErrors;
  };

  const handleNext = async () => {
    if (!currentStepData) return;

    // Validate current step
    if (!validateFields()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Submit step data
      const fieldValues = currentStepData.fields.reduce((acc, field) => {
        acc[field.name] = formData[field.name];
        return acc;
      }, {} as Record<string, any>);

      const submission = {
        stepId: currentStepData.id,
        fieldValues,
        timestamp: new Date(),
        isValid: true
      };

      const success = await submitStep(submission);
      
      if (success) {
        // Check if this is the last step
        if (currentStepData.isEndStep) {
          // Handle flow completion
          if (!isPreview) {
            clearProgress();
          }
        } else {
          goToNextStep();
        }
      }
    } catch (error) {
      console.error('Error submitting step:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrevious = () => {
    goToPreviousStep();
  };

  const handleRestart = () => {
    if (window.confirm('Are you sure you want to restart this flow? All progress will be lost.')) {
      clearProgress();
      goToFirstStep();
    }
  };

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center h-full bg-white ${className}`}>
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-nubank-purple border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading flow...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center justify-center h-full bg-white ${className}`}>
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!activeFlow || !currentStepData) {
    return (
      <div className={`flex items-center justify-center h-full bg-white ${className}`}>
        <div className="text-center">
          <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Flow not found</h2>
          <p className="text-gray-600">The requested flow could not be loaded.</p>
        </div>
      </div>
    );
  }

  // Check if flow is completed
  const isCompleted = currentStepData.isEndStep && navigationState.completionPercentage === 100;

  return (
    <div className={`flex flex-col h-full bg-white ${className}`}>
      {/* Progress Bar */}
      <ProgressBar 
        currentStep={navigationState.currentStepIndex}
        totalSteps={navigationState.totalSteps}
        completionPercentage={navigationState.completionPercentage}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {isCompleted ? (
          /* Completion Screen */
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-8 h-8 text-white" />
              </div>
              
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Application Complete!
              </h2>
              
              <p className="text-gray-600 mb-6">
                Thank you for completing your {activeFlow.productType.replace('_', ' ')} application. 
                We'll review your information and get back to you soon.
              </p>

              <div className="bg-nubank-purple/5 border border-nubank-purple/20 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-center space-x-2 text-nubank-purple">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    Estimated completion time: {activeFlow.estimatedCompletionTime} minutes
                  </span>
                </div>
              </div>

              {!isPreview && (
                <div className="space-y-3">
                  <button
                    onClick={handleRestart}
                    className="btn-secondary w-full"
                  >
                    Start New Application
                  </button>
                  
                  <p className="text-xs text-gray-500">
                    Your progress has been saved and submitted
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Step Content */
          <>
            <div className="flex-1 overflow-y-auto">
              <StepRenderer
                step={currentStepData}
                formData={formData}
                validationErrors={validationErrors}
                onFieldChange={handleFieldChange}
                isPreview={isPreview}
              />
            </div>

            {/* Navigation */}
            <div className="border-t border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={handlePrevious}
                  disabled={!navigationState.canGoBack}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <div className="text-sm text-gray-500">
                  Step {navigationState.currentStepIndex} of {navigationState.totalSteps}
                </div>

                <button
                  onClick={handleNext}
                  disabled={isSubmitting}
                  className="btn-primary flex items-center space-x-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Submitting...</span>
                    </>
                  ) : currentStepData.isEndStep ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Complete</span>
                    </>
                  ) : (
                    <>
                      <span>Next</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Preview Mode Indicator */}
      {isPreview && (
        <div className="bg-blue-600 text-white text-center text-xs py-2">
          Preview Mode - Changes will not be saved
        </div>
      )}
    </div>
  );
};

export default FlowRunner;
