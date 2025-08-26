import React from 'react';
import { Check } from 'lucide-react';

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  completionPercentage: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  currentStep,
  totalSteps,
  completionPercentage
}) => {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      {/* Progress Text */}
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-medium text-gray-900">
          Step {currentStep} of {totalSteps}
        </div>
        <div className="text-sm text-gray-600">
          {completionPercentage}% complete
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative">
        {/* Background */}
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          {/* Progress Fill */}
          <div
            className="h-full bg-gradient-to-r from-nubank-purple to-nubank-lightpurple rounded-full transition-all duration-500 ease-out"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>

        {/* Step Indicators */}
        <div className="absolute inset-0 flex justify-between items-center">
          {Array.from({ length: totalSteps }, (_, index) => {
            const stepNumber = index + 1;
            const isCompleted = stepNumber < currentStep;
            const isCurrent = stepNumber === currentStep;
            
            return (
              <div
                key={stepNumber}
                className={`
                  w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300
                  ${isCompleted 
                    ? 'bg-nubank-purple border-nubank-purple text-white' 
                    : isCurrent
                    ? 'bg-white border-nubank-purple text-nubank-purple shadow-lg'
                    : 'bg-white border-gray-300 text-gray-400'
                  }
                `}
                style={{
                  transform: isCurrent ? 'scale(1.1)' : 'scale(1)',
                  boxShadow: isCurrent ? '0 0 0 4px rgba(138, 5, 190, 0.1)' : 'none'
                }}
              >
                {isCompleted ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <span className="text-xs font-bold">{stepNumber}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Estimated Time */}
      <div className="mt-3 text-center">
        <span className="text-xs text-gray-500">
          {totalSteps - currentStep + 1} steps remaining
        </span>
      </div>
    </div>
  );
};

export default ProgressBar;
