import React, { useState } from 'react';
import { 
  FlowStartConfig as FlowStartConfigType, 
  FlowTrigger, 
  FlowTriggerType, 
  FlowTriggerSettings 
} from '../../types/flow';
import { 
  Plus, 
  Settings, 
  Trash2, 
  Globe, 
  Webhook, 
  Mail, 
  QrCode, 
  Key, 
  Clock, 
  User,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface FlowStartConfigProps {
  startConfig?: FlowStartConfigType;
  onUpdate: (config: FlowStartConfigType) => void;
  onTriggerSelect?: (trigger: FlowTrigger | null) => void;
  selectedTriggerId?: string | null;
}

const triggerTypeIcons: Record<FlowTriggerType, React.ComponentType<any>> = {
  webhook: Webhook,
  public_form: Globe,
  email_link: Mail,
  qr_code: QrCode,
  api: Key,
  scheduled: Clock,
  manual: User
};

const triggerTypeLabels: Record<FlowTriggerType, string> = {
  webhook: 'Webhook',
  public_form: 'Public Form',
  email_link: 'Email Link',
  qr_code: 'QR Code',
  api: 'API',
  scheduled: 'Scheduled',
  manual: 'Manual'
};

const triggerTypeDescriptions: Record<FlowTriggerType, string> = {
  webhook: 'Triggered by an external HTTP call',
  public_form: 'Public form accessible via URL',
  email_link: 'Link sent by email to start the flow',
  qr_code: 'QR Code that starts the flow when scanned',
  api: 'API integration for external systems',
  scheduled: 'Flow executed automatically at scheduled times',
  manual: 'Started manually by an operator'
};

const getDefaultTriggerSettings = (type: FlowTriggerType, config: FlowStartConfigType): FlowTriggerSettings => {
  switch (type) {
    case 'webhook':
      return {
        webhookUrl: '',
        webhookMethod: 'POST',
        webhookHeaders: {}
      };
    case 'public_form':
      return {
        publicFormTitle: config.title,
        publicFormDescription: config.description,
        allowAnonymous: true
      };
    case 'email_link':
      return {
        emailSubject: `Complete: ${config.title}`,
        emailSender: 'noreply@nubank.com'
      };
    case 'qr_code':
      return {
        qrCodeSize: 200
      };
    case 'api':
      return {
        apiKey: '',
        apiEndpoint: '/api/flows/start'
      };
    case 'scheduled':
      return {
        scheduleType: 'once',
        scheduleRecurrence: 'daily'
      };
    case 'manual':
      return {
        requiresApproval: false,
        approvers: []
      };
    default:
      return {};
  }
};

const FlowStartConfig: React.FC<FlowStartConfigProps> = ({ 
  startConfig, 
  onUpdate, 
  onTriggerSelect,
  selectedTriggerId 
}) => {
  const [showAddTrigger, setShowAddTrigger] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const config: FlowStartConfigType = startConfig || {
    id: uuidv4(),
    title: 'Flow Start',
    description: 'Configure how this flow can be started',
    triggers: [],
    allowMultipleSubmissions: false,
    requiresAuthentication: false
  };

  // Note: selectedTrigger calculation moved inline to avoid unused variable warning

  const handleConfigUpdate = (updates: Partial<FlowStartConfigType>) => {
    const updatedConfig = { ...config, ...updates };
    onUpdate(updatedConfig);
  };

  const handleAddTrigger = (type: FlowTriggerType) => {
    const newTrigger: FlowTrigger = {
      id: uuidv4(),
      type,
      name: triggerTypeLabels[type],
      description: triggerTypeDescriptions[type],
      enabled: true,
      settings: getDefaultTriggerSettings(type, config)
    };

    handleConfigUpdate({
      triggers: [...config.triggers, newTrigger]
    });

    setShowAddTrigger(false);
    onTriggerSelect?.(newTrigger);
  };

  const handleDeleteTrigger = (triggerId: string) => {
    if (window.confirm('Are you sure you want to remove this trigger?')) {
      const updatedTriggers = config.triggers.filter(trigger => trigger.id !== triggerId);
      handleConfigUpdate({ triggers: updatedTriggers });
      
      if (selectedTriggerId === triggerId) {
        onTriggerSelect?.(null);
      }
    }
  };

  const toggleTrigger = (triggerId: string) => {
    const updatedTriggers = config.triggers.map(trigger =>
      trigger.id === triggerId ? { ...trigger, enabled: !trigger.enabled } : trigger
    );
    handleConfigUpdate({ triggers: updatedTriggers });
  };

  // If no triggers configured, show compact setup UI
  if (config.triggers.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-md p-3 mb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-nubank-purple/10 rounded flex items-center justify-center">
              <Settings className="w-3 h-3 text-nubank-purple" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-900">Flow Start</h3>
              <p className="text-xs text-gray-500">No triggers configured</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddTrigger(true)}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            title="Add Trigger"
          >
            <Plus className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Add Trigger Modal */}
        {showAddTrigger && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
              <div className="p-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Add Trigger</h3>
                <p className="text-sm text-gray-500">Choose how this flow can be started</p>
              </div>
              
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                {(Object.keys(triggerTypeLabels) as FlowTriggerType[]).map((type) => {
                  const Icon = triggerTypeIcons[type];
                  return (
                    <button
                      key={type}
                      onClick={() => handleAddTrigger(type)}
                      className="p-3 border border-gray-200 rounded-lg hover:border-nubank-purple hover:bg-nubank-purple/5 transition-colors text-left"
                    >
                      <div className="flex items-start space-x-2">
                        <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                          <Icon className="w-4 h-4 text-gray-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {triggerTypeLabels[type]}
                          </h4>
                          <p className="text-xs text-gray-500 mt-1">
                            {triggerTypeDescriptions[type]}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-4 border-t border-gray-200 flex justify-end">
                <button
                  onClick={() => setShowAddTrigger(false)}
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
  }

  // Main UI with configured triggers - condensed and collapsible
  return (
    <div className="bg-white border border-gray-200 rounded-md mb-2">
      {/* Compact Header */}
      <div 
        className="p-2 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-nubank-purple/10 rounded flex items-center justify-center">
              <Settings className="w-3 h-3 text-nubank-purple" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-medium text-gray-900">Flow Start</h3>
                <div className="flex items-center space-x-1">
                  {config.triggers.slice(0, 3).map((trigger) => {
                    const Icon = triggerTypeIcons[trigger.type];
                    return (
                      <div 
                        key={trigger.id}
                        className={`w-4 h-4 rounded flex items-center justify-center ${
                          trigger.enabled ? 'bg-green-100' : 'bg-gray-100'
                        }`}
                        title={trigger.name}
                      >
                        <Icon className={`w-2 h-2 ${
                          trigger.enabled ? 'text-green-600' : 'text-gray-400'
                        }`} />
                      </div>
                    );
                  })}
                  {config.triggers.length > 3 && (
                    <span className="text-xs text-gray-500">+{config.triggers.length - 3}</span>
                  )}
                </div>
              </div>
              <p className="text-xs text-gray-500">
                {config.triggers.length} trigger{config.triggers.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex items-center space-x-1">
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-400" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Content */}
      {isExpanded && (
        <div className="border-t border-gray-200 p-2">
          {/* Triggers List - Condensed */}
          <div className="space-y-1">
            {config.triggers.map((trigger) => {
              const Icon = triggerTypeIcons[trigger.type];
              const ToggleIcon = trigger.enabled ? ToggleRight : ToggleLeft;
              
              return (
                <div
                  key={trigger.id}
                  className={`p-2 border rounded cursor-pointer transition-all group ${
                    selectedTriggerId === trigger.id
                      ? 'border-nubank-purple bg-nubank-purple/5'
                      : 'border-gray-200 hover:border-gray-300'
                  } ${!trigger.enabled ? 'opacity-60' : ''}`}
                  onClick={() => onTriggerSelect?.(trigger)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-5 h-5 rounded flex items-center justify-center ${
                        trigger.enabled ? 'bg-green-100' : 'bg-gray-100'
                      }`}>
                        <Icon className={`w-3 h-3 ${
                          trigger.enabled ? 'text-green-600' : 'text-gray-400'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">{trigger.name}</h4>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTrigger(trigger.id);
                        }}
                        className="p-1 hover:bg-gray-200 rounded transition-colors"
                        title={trigger.enabled ? 'Disable' : 'Enable'}
                      >
                        <ToggleIcon className={`w-4 h-4 ${
                          trigger.enabled ? 'text-green-500' : 'text-gray-400'
                        }`} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTrigger(trigger.id);
                        }}
                        className="p-1 hover:bg-red-100 rounded transition-colors"
                        title="Remove Trigger"
                      >
                        <Trash2 className="w-3 h-3 text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Trigger Button - Compact */}
          <button
            onClick={() => setShowAddTrigger(true)}
            className="w-full mt-2 p-2 border border-dashed border-gray-300 rounded text-gray-500 hover:border-nubank-purple hover:text-nubank-purple transition-colors text-sm"
          >
            <Plus className="w-3 h-3 inline mr-1" />
            Add Trigger
          </button>
        </div>
      )}

      {/* Add Trigger Modal - Compact */}
      {showAddTrigger && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Add Trigger</h3>
              <p className="text-sm text-gray-500">Choose how this flow can be started</p>
            </div>
            
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {(Object.keys(triggerTypeLabels) as FlowTriggerType[]).map((type) => {
                const Icon = triggerTypeIcons[type];
                return (
                  <button
                    key={type}
                    onClick={() => handleAddTrigger(type)}
                    className="p-3 border border-gray-200 rounded-lg hover:border-nubank-purple hover:bg-nubank-purple/5 transition-colors text-left"
                  >
                    <div className="flex items-start space-x-2">
                      <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4 text-gray-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {triggerTypeLabels[type]}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1">
                          {triggerTypeDescriptions[type]}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-4 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowAddTrigger(false)}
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

export default FlowStartConfig;
