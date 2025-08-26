import React from 'react';
import { FlowStep, FormField } from '../../types/flow';

interface MobilePreviewProps {
  step: FlowStep;
}

const MobilePreview: React.FC<MobilePreviewProps> = ({ step }) => {
  const renderField = (field: FormField) => {
    const baseInputStyles = "w-full h-10 px-3 border-b-2 border-gray-200 bg-transparent text-lg font-medium placeholder-gray-400 focus:outline-none focus:border-nubank-purple";
    
    switch (field.type) {
      case 'text':
      case 'email':
      case 'phone':
        return (
          <div key={field.id} className="mb-6">
            <input
              type={field.type === 'email' ? 'email' : field.type === 'phone' ? 'tel' : 'text'}
              placeholder={field.placeholder || field.label}
              className={baseInputStyles}
              readOnly
            />
            {field.description && (
              <p className="text-sm text-gray-500 mt-2 px-3">{field.description}</p>
            )}
          </div>
        );
      
      case 'number':
        return (
          <div key={field.id} className="mb-6">
            <input
              type="number"
              placeholder={field.placeholder || field.label}
              className={baseInputStyles}
              readOnly
            />
            {field.description && (
              <p className="text-sm text-gray-500 mt-2 px-3">{field.description}</p>
            )}
          </div>
        );
      
      case 'select':
        return (
          <div key={field.id} className="mb-6">
            <select className={`${baseInputStyles} appearance-none`} disabled>
              <option>{field.placeholder || field.label}</option>
              {field.options?.map((option, idx) => (
                <option key={idx} value={option.value}>{option.label}</option>
              ))}
            </select>
            {field.description && (
              <p className="text-sm text-gray-500 mt-2 px-3">{field.description}</p>
            )}
          </div>
        );
      
      case 'radio':
        return (
          <div key={field.id} className="mb-6">
            <div className="px-3 mb-3">
              <p className="text-sm font-medium text-gray-700">{field.label}</p>
              {field.description && (
                <p className="text-sm text-gray-500 mt-1">{field.description}</p>
              )}
            </div>
            <div className="space-y-3">
              {field.options?.map((option, idx) => (
                <label key={idx} className="flex items-center px-3">
                  <input type="radio" name={field.id} className="mr-3" disabled />
                  <span className="text-base">{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        );
      
      case 'checkbox':
        return (
          <div key={field.id} className="mb-6">
            <div className="px-3 mb-3">
              <p className="text-sm font-medium text-gray-700">{field.label}</p>
              {field.description && (
                <p className="text-sm text-gray-500 mt-1">{field.description}</p>
              )}
            </div>
            <div className="space-y-3">
              {field.options?.map((option, idx) => (
                <label key={idx} className="flex items-center px-3">
                  <input type="checkbox" className="mr-3" disabled />
                  <span className="text-base">{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        );
      
      case 'date':
        return (
          <div key={field.id} className="mb-6">
            <input
              type="date"
              placeholder={field.placeholder || field.label}
              className={baseInputStyles}
              readOnly
            />
            {field.description && (
              <p className="text-sm text-gray-500 mt-2 px-3">{field.description}</p>
            )}
          </div>
        );
      
      case 'file':
        return (
          <div key={field.id} className="mb-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <div className="text-gray-400 mb-2">
                <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p className="text-sm text-gray-600">{field.placeholder || 'Tap to upload file'}</p>
            </div>
            {field.description && (
              <p className="text-sm text-gray-500 mt-2 px-3">{field.description}</p>
            )}
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="w-96 bg-gray-100 flex items-center justify-center p-4">
      {/* Mobile Device Frame */}
      <div 
        className="relative bg-white rounded-[2.5rem] p-2 shadow-2xl"
        style={{ width: '375px', height: '667px' }}
      >
        {/* Status Bar */}
        <div className="flex justify-between items-center px-6 py-1 text-xs">
          <div className="flex items-center space-x-1">
            {/* Signal bars */}
            <div className="flex space-x-1">
              {[1,2,3,4,5].map((bar) => (
                <div 
                  key={bar}
                  className="w-1 bg-black rounded-full"
                  style={{ height: `${bar * 2 + 2}px` }}
                />
              ))}
            </div>
            <span className="ml-2 text-xs">Carrier</span>
          </div>
          
          <div className="font-medium">9:41</div>
          
          <div className="flex items-center space-x-1">
            {/* WiFi icon */}
            <div className="w-4 h-3 relative">
              <div className="absolute bottom-0 left-0 w-1 h-1 bg-black rounded-full"></div>
              <div className="absolute bottom-0 left-1 w-1 h-2 bg-black rounded-full"></div>
              <div className="absolute bottom-0 left-2 w-1 h-3 bg-black rounded-full"></div>
            </div>
            {/* Battery */}
            <div className="w-6 h-3 border border-black rounded-sm relative">
              <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-0.5 h-1 bg-black rounded-r"></div>
              <div className="w-5 h-2 bg-black rounded-sm m-0.5"></div>
            </div>
          </div>
        </div>

        {/* Navigation Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          {/* Back Arrow */}
          <button className="p-2">
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          {/* Progress indicator */}
          <div className="flex-1 flex justify-center">
            <div className="w-32 h-1 bg-gray-200 rounded-full">
              <div className="w-8 h-1 bg-nubank-purple rounded-full"></div>
            </div>
          </div>
          
          <div className="w-6"></div> {/* Spacer */}
        </div>

        {/* Header */}
        <div className="px-6 py-6">
          <h1 className="text-2xl font-medium text-gray-900 leading-tight">
            {step.title}
          </h1>
          {step.description && (
            <p className="text-lg text-gray-600 mt-2 leading-relaxed">
              {step.description}
            </p>
          )}
        </div>

        {/* Content Area - Scrollable */}
        <div className="px-6 flex-1 overflow-y-auto" style={{ maxHeight: '400px' }}>
          {step.fields.length > 0 ? (
            <div className="space-y-4">
              {step.fields.map(renderField)}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-4">📝</div>
              <p>No fields configured yet</p>
              <p className="text-sm">Add fields to see them here</p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="px-6 py-4">
          <button 
            className="w-full h-12 bg-nubank-purple text-white rounded-xl font-medium text-lg shadow-lg disabled:opacity-50"
            disabled
          >
            Continue
          </button>
        </div>

        {/* Home Indicator */}
        <div className="flex justify-center pb-2">
          <div className="w-32 h-1 bg-black rounded-full opacity-30"></div>
        </div>
      </div>
    </div>
  );
};

export default MobilePreview;
