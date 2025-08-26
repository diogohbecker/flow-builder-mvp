import React, { useState } from 'react';
import { flowPersistence } from '../../utils/persistence';
import { useFlowBuilderStore } from '../../store/flowBuilderStore';
import { 
  Download, 
  Upload, 
  Trash2, 
  Database, 
  Info,
  CheckCircle,
  AlertCircle,
  XCircle
} from 'lucide-react';

interface PersistenceManagerProps {
  onClose: () => void;
}

const PersistenceManager: React.FC<PersistenceManagerProps> = ({ onClose }) => {
  const { flows, loadFlows } = useFlowBuilderStore();
  const [storageInfo, setStorageInfo] = useState(flowPersistence.getStorageInfo());
  const [importData, setImportData] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const refreshStorageInfo = () => {
    setStorageInfo(flowPersistence.getStorageInfo());
  };

  const handleExport = () => {
    try {
      const exportData = flowPersistence.exportFlows();
      const blob = new Blob([exportData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `flows-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setFeedback({
        type: 'success',
        message: 'Flows exported successfully!'
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: 'Failed to export flows'
      });
    }
  };

  const handleImport = (merge: boolean = false) => {
    if (!importData.trim()) {
      setFeedback({
        type: 'error',
        message: 'Please paste the import data first'
      });
      return;
    }

    try {
      const result = flowPersistence.importFlows(importData, merge);
      
      if (result.success) {
        setFeedback({
          type: 'success',
          message: result.message
        });
        loadFlows(); // Refresh the store
        refreshStorageInfo();
        setImportData('');
      } else {
        setFeedback({
          type: 'error',
          message: result.message
        });
      }
    } catch (error) {
      setFeedback({
        type: 'error',
        message: 'Failed to import flows'
      });
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all flows? This action cannot be undone.')) {
      const success = flowPersistence.clearFlows();
      
      if (success) {
        setFeedback({
          type: 'success',
          message: 'All flows cleared successfully'
        });
        loadFlows();
        refreshStorageInfo();
      } else {
        setFeedback({
          type: 'error',
          message: 'Failed to clear flows'
        });
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const FeedbackIcon = feedback?.type === 'success' ? CheckCircle :
                     feedback?.type === 'error' ? XCircle : AlertCircle;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Database className="w-6 h-6 text-nubank-purple" />
            <h2 className="text-xl font-semibold text-gray-900">Persistence Manager</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XCircle className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Feedback */}
          {feedback && (
            <div className={`p-4 rounded-lg border flex items-center space-x-3 ${
              feedback.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' :
              feedback.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' :
              'bg-blue-50 border-blue-200 text-blue-800'
            }`}>
              <FeedbackIcon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium">{feedback.message}</span>
              <button
                onClick={() => setFeedback(null)}
                className="ml-auto p-1 hover:bg-white hover:bg-opacity-50 rounded"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Storage Statistics */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Info className="w-5 h-5 text-gray-500" />
              <h3 className="font-medium text-gray-900">Storage Information</h3>
              <button
                onClick={refreshStorageInfo}
                className="text-nubank-purple hover:text-nubank-darkpurple text-sm font-medium"
              >
                Refresh
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Total Flows:</span>
                <span className="font-medium ml-2">{storageInfo.totalFlows}</span>
              </div>
              <div>
                <span className="text-gray-600">Storage Size:</span>
                <span className="font-medium ml-2">{formatFileSize(storageInfo.storageSize)}</span>
              </div>
              <div>
                <span className="text-gray-600">Version:</span>
                <span className="font-medium ml-2">{storageInfo.version || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-600">Last Updated:</span>
                <span className="font-medium ml-2">
                  {storageInfo.lastUpdated 
                    ? new Date(storageInfo.lastUpdated).toLocaleString()
                    : 'N/A'
                  }
                </span>
              </div>
            </div>
          </div>

          {/* Export Section */}
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900 flex items-center space-x-2">
              <Download className="w-5 h-5" />
              <span>Export Flows</span>
            </h3>
            <p className="text-sm text-gray-600">
              Download all your flows as a JSON backup file that can be imported later.
            </p>
            <button
              onClick={handleExport}
              className="btn-primary flex items-center space-x-2"
              disabled={flows.length === 0}
            >
              <Download className="w-4 h-4" />
              <span>Export All Flows</span>
            </button>
          </div>

          {/* Import Section */}
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900 flex items-center space-x-2">
              <Upload className="w-5 h-5" />
              <span>Import Flows</span>
            </h3>
            <p className="text-sm text-gray-600">
              Paste the JSON data from a previously exported backup to restore flows.
            </p>
            
            <textarea
              value={importData}
              onChange={(e) => setImportData(e.target.value)}
              placeholder="Paste exported JSON data here..."
              className="w-full h-32 p-3 border border-gray-300 rounded-lg text-sm font-mono resize-none focus:ring-2 focus:ring-nubank-purple focus:border-nubank-purple"
            />
            
            <div className="flex space-x-2">
              <button
                onClick={() => handleImport(false)}
                className="btn-primary flex items-center space-x-2"
                disabled={!importData.trim()}
              >
                <Upload className="w-4 h-4" />
                <span>Replace All</span>
              </button>
              <button
                onClick={() => handleImport(true)}
                className="btn-secondary flex items-center space-x-2"
                disabled={!importData.trim()}
              >
                <Upload className="w-4 h-4" />
                <span>Merge</span>
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border border-red-200 rounded-lg p-4 bg-red-50">
            <h3 className="font-medium text-red-900 flex items-center space-x-2 mb-3">
              <Trash2 className="w-5 h-5" />
              <span>Danger Zone</span>
            </h3>
            <p className="text-sm text-red-700 mb-3">
              Clear all stored flows from localStorage. This action cannot be undone.
            </p>
            <button
              onClick={handleClearAll}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2 text-sm font-medium"
              disabled={flows.length === 0}
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Flows</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersistenceManager;
