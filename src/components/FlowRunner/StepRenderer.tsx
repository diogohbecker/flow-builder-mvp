import React from 'react';
import { FlowStep, FormField } from '../../types/flow';
import { AlertCircle, Info } from 'lucide-react';

interface StepRendererProps {
  step: FlowStep;
  formData: Record<string, any>;
  validationErrors: Record<string, string[]>;
  onFieldChange: (fieldName: string, value: any) => void;
  isPreview?: boolean;
}

const StepRenderer: React.FC<StepRendererProps> = ({
  step,
  formData,
  validationErrors,
  onFieldChange,
  isPreview = false
}) => {
  const renderField = (field: FormField) => {
    const value = formData[field.name] || field.defaultValue || '';
    const errors = validationErrors[field.name] || [];
    const hasError = errors.length > 0;

    const baseInputClasses = `
      w-full px-4 py-3 border rounded-lg text-base transition-colors
      ${hasError 
        ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
        : 'border-gray-300 focus:border-nubank-purple focus:ring-nubank-purple'
      }
      focus:ring-2 focus:ring-opacity-20 outline-none
    `;

    const renderInput = () => {
      switch (field.type) {
        case 'text':
          return (
            <input
              type="text"
              id={field.id}
              name={field.name}
              value={value}
              onChange={(e) => onFieldChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              className={baseInputClasses}
              maxLength={field.maxLength}
              minLength={field.minLength}
              required={field.required}
            />
          );

        case 'email':
          return (
            <input
              type="email"
              id={field.id}
              name={field.name}
              value={value}
              onChange={(e) => onFieldChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              className={baseInputClasses}
              required={field.required}
            />
          );

        case 'phone':
          return (
            <input
              type="tel"
              id={field.id}
              name={field.name}
              value={value}
              onChange={(e) => onFieldChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              className={baseInputClasses}
              required={field.required}
            />
          );

        case 'number':
          return (
            <input
              type="number"
              id={field.id}
              name={field.name}
              value={value}
              onChange={(e) => onFieldChange(field.name, parseFloat(e.target.value) || '')}
              placeholder={field.placeholder}
              className={baseInputClasses}
              required={field.required}
            />
          );

        case 'date':
          return (
            <input
              type="date"
              id={field.id}
              name={field.name}
              value={value}
              onChange={(e) => onFieldChange(field.name, e.target.value)}
              className={baseInputClasses}
              required={field.required}
            />
          );

        case 'select':
          return (
            <select
              id={field.id}
              name={field.name}
              value={value}
              onChange={(e) => onFieldChange(field.name, e.target.value)}
              className={baseInputClasses}
              required={field.required}
            >
              {field.placeholder && (
                <option value="">{field.placeholder}</option>
              )}
              {(field.options || []).map((option, index) => (
                <option key={index} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          );

        case 'radio':
          return (
            <div className="space-y-3">
              {(field.options || []).map((option, index) => (
                <label
                  key={index}
                  className={`
                    flex items-center p-3 border rounded-lg cursor-pointer transition-colors
                    ${value === option.value 
                      ? 'border-nubank-purple bg-nubank-purple/5' 
                      : 'border-gray-300 hover:border-gray-400'
                    }
                  `}
                >
                  <input
                    type="radio"
                    name={field.name}
                    value={option.value}
                    checked={value === option.value}
                    onChange={(e) => onFieldChange(field.name, e.target.value)}
                    className="w-4 h-4 text-nubank-purple border-gray-300 focus:ring-nubank-purple focus:ring-2"
                    required={field.required}
                  />
                  <span className="ml-3 text-gray-900">{option.label}</span>
                </label>
              ))}
            </div>
          );

        case 'checkbox':
          return (
            <div className="space-y-3">
              {(field.options || []).map((option, index) => {
                const isChecked = Array.isArray(value) 
                  ? value.includes(option.value)
                  : value === option.value;

                return (
                  <label
                    key={index}
                    className={`
                      flex items-center p-3 border rounded-lg cursor-pointer transition-colors
                      ${isChecked 
                        ? 'border-nubank-purple bg-nubank-purple/5' 
                        : 'border-gray-300 hover:border-gray-400'
                      }
                    `}
                  >
                    <input
                      type="checkbox"
                      name={field.name}
                      value={option.value}
                      checked={isChecked}
                      onChange={(e) => {
                        const currentValues = Array.isArray(value) ? value : [];
                        if (e.target.checked) {
                          onFieldChange(field.name, [...currentValues, option.value]);
                        } else {
                          onFieldChange(field.name, currentValues.filter(v => v !== option.value));
                        }
                      }}
                      className="w-4 h-4 text-nubank-purple border-gray-300 rounded focus:ring-nubank-purple focus:ring-2"
                    />
                    <span className="ml-3 text-gray-900">{option.label}</span>
                  </label>
                );
              })}
            </div>
          );

        case 'file':
          return (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
              <input
                type="file"
                id={field.id}
                name={field.name}
                onChange={(e) => onFieldChange(field.name, e.target.files?.[0])}
                className="hidden"
                required={field.required}
              />
              <label
                htmlFor={field.id}
                className="cursor-pointer"
              >
                <div className="text-gray-500">
                  <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-sm">
                    {value?.name || 'Click to upload file'}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {field.placeholder || 'Select a file to upload'}
                  </p>
                </div>
              </label>
            </div>
          );

        default:
          return (
            <input
              type="text"
              id={field.id}
              name={field.name}
              value={value}
              onChange={(e) => onFieldChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              className={baseInputClasses}
              required={field.required}
            />
          );
      }
    };

    return (
      <div key={field.id} className="space-y-2">
        <label
          htmlFor={field.id}
          className="block text-sm font-medium text-gray-900"
        >
          {field.label}
          {field.required && <span className="text-red-500 ml-1">*</span>}
        </label>

        {field.description && (
          <div className="flex items-start space-x-2 text-sm text-gray-600 mb-2">
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>{field.description}</p>
          </div>
        )}

        {renderInput()}

        {/* Validation Errors */}
        {hasError && (
          <div className="space-y-1">
            {errors.map((error, index) => (
              <div key={index} className="flex items-center space-x-2 text-sm text-red-600">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            ))}
          </div>
        )}

        {/* Character Count for text fields */}
        {['text', 'email', 'phone'].includes(field.type) && field.maxLength && (
          <div className="text-xs text-gray-500 text-right">
            {String(value).length} / {field.maxLength}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      {/* Step Header */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {step.title}
        </h1>
        
        {step.description && (
          <p className="text-gray-600 leading-relaxed">
            {step.description}
          </p>
        )}
      </div>

      {/* Fields */}
      <div className="space-y-6">
        {step.fields.map(renderField)}
      </div>

      {/* Step is empty */}
      {step.fields.length === 0 && (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Info className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {step.title}
          </h3>
          {step.description && (
            <p className="text-gray-600">
              {step.description}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default StepRenderer;
