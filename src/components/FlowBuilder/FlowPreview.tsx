import React from 'react';
import { useFlowBuilderStore } from '../../store/flowBuilderStore';
import { Edit3, X } from 'lucide-react';
import FlowRunner from '../FlowRunner/FlowRunner';

const FlowPreview: React.FC = () => {
  const { selectedFlow, setPreviewMode } = useFlowBuilderStore();

  if (!selectedFlow) return null;

  return (
    <div className="h-full flex flex-col bg-gray-100">
      {/* Preview Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-3">
              <h2 className="text-lg font-semibold text-gray-900">Flow Preview</h2>
              <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                Preview Mode
              </span>
            </div>
            <p className="text-gray-600 text-sm mt-1">
              This is how "{selectedFlow.name}" will appear to users
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPreviewMode(false)}
              className="flex items-center space-x-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Flow</span>
            </button>
            
            <button
              onClick={() => setPreviewMode(false)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Frame */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden" 
             style={{ width: '375px', height: '667px' }}>
          
          {/* Mobile Header */}
          <div className="bg-gray-900 text-white p-2 text-center text-sm">
            <div className="flex items-center justify-center space-x-1">
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <span className="mx-2">Nubank</span>
              <div className="w-6 h-3 border border-white rounded-sm flex">
                <div className="flex-1 bg-white rounded-l-sm"></div>
                <div className="w-1 bg-white"></div>
              </div>
            </div>
          </div>

          {/* Flow Content */}
          <div className="h-full">
            <FlowRunner 
              flow={selectedFlow} 
              isPreview={true}
              className="h-full"
            />
          </div>
        </div>
      </div>

      {/* Preview Controls */}
      <div className="bg-white border-t border-gray-200 p-4">
        <div className="flex items-center justify-center space-x-4">
          <div className="text-sm text-gray-600">
            Preview shows the mobile user experience
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span className="text-sm text-gray-600">
              {selectedFlow.steps.length} steps • {selectedFlow.estimatedCompletionTime}min estimated
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlowPreview;
