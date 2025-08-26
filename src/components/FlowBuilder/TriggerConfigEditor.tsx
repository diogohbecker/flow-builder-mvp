import React, { useState } from 'react';
import { FlowTrigger, FlowTriggerSettings } from '../../types/flow';
import { 
  Save, 
  Copy, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  TestTube, 
  Settings, 
  Globe, 
  Webhook, 
  Mail, 
  QrCode, 
  Key, 
  Clock, 
  User,
  ExternalLink,
  Code,
  Database,
  Shield,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';

interface TriggerConfigEditorProps {
  trigger: FlowTrigger;
  onUpdate: (triggerSettings: FlowTriggerSettings) => void;
  onTest?: () => void;
}

const TriggerConfigEditor: React.FC<TriggerConfigEditorProps> = ({ trigger, onUpdate, onTest }) => {
  const [showApiKey, setShowApiKey] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');

  const handleSettingsUpdate = (updates: Partial<FlowTriggerSettings>) => {
    const newSettings = { ...trigger.settings, ...updates };
    onUpdate(newSettings);
  };

  const handleTest = async () => {
    if (onTest) {
      setTestStatus('testing');
      try {
        await onTest();
        setTestStatus('success');
        setTimeout(() => setTestStatus('idle'), 3000);
      } catch (error) {
        setTestStatus('error');
        setTimeout(() => setTestStatus('idle'), 3000);
      }
    }
  };

  const generateApiKey = () => {
    const key = 'nub_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    handleSettingsUpdate({ apiKey: key });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const renderTestButton = () => (
    <button
      onClick={handleTest}
      disabled={testStatus === 'testing'}
      className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        testStatus === 'success'
          ? 'bg-green-100 text-green-700 border border-green-200'
          : testStatus === 'error'
          ? 'bg-red-100 text-red-700 border border-red-200'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
      }`}
    >
      {testStatus === 'testing' ? (
        <RefreshCw className="w-4 h-4 animate-spin" />
      ) : testStatus === 'success' ? (
        <CheckCircle className="w-4 h-4" />
      ) : testStatus === 'error' ? (
        <AlertTriangle className="w-4 h-4" />
      ) : (
        <TestTube className="w-4 h-4" />
      )}
      <span>
        {testStatus === 'testing' ? 'Testing...' : 
         testStatus === 'success' ? 'Test Passed' :
         testStatus === 'error' ? 'Test Failed' : 'Test Configuration'}
      </span>
    </button>
  );

  const renderWebhookConfig = () => (
    <div className="space-y-6">
      {/* Basic Configuration */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <Database className="w-4 h-4 mr-2" />
          Webhook Endpoint
        </h4>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Webhook URL</label>
            <div className="flex space-x-2">
              <input
                type="url"
                value={trigger.settings.webhookUrl || ''}
                onChange={(e) => handleSettingsUpdate({ webhookUrl: e.target.value })}
                placeholder="https://your-domain.com/webhooks/flow-trigger"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
              />
              <button
                onClick={() => copyToClipboard(trigger.settings.webhookUrl || '')}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                title="Copy URL"
              >
                <Copy className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">HTTP Method</label>
            <select
              value={trigger.settings.webhookMethod || 'POST'}
              onChange={(e) => handleSettingsUpdate({ webhookMethod: e.target.value as 'POST' | 'GET' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
            >
              <option value="POST">POST</option>
              <option value="GET">GET</option>
            </select>
          </div>
        </div>
      </div>

      {/* Headers Configuration */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <Shield className="w-4 h-4 mr-2" />
          Request Headers
        </h4>
        <div className="space-y-2">
          {Object.entries(trigger.settings.webhookHeaders || {}).map(([key, value], index) => (
            <div key={index} className="flex space-x-2">
              <input
                type="text"
                value={key}
                onChange={(e) => {
                  const newHeaders = { ...trigger.settings.webhookHeaders };
                  delete newHeaders[key];
                  newHeaders[e.target.value] = value;
                  handleSettingsUpdate({ webhookHeaders: newHeaders });
                }}
                placeholder="Header name"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <input
                type="text"
                value={value}
                onChange={(e) => {
                  const newHeaders = { ...trigger.settings.webhookHeaders };
                  newHeaders[key] = e.target.value;
                  handleSettingsUpdate({ webhookHeaders: newHeaders });
                }}
                placeholder="Header value"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <button
                onClick={() => {
                  const newHeaders = { ...trigger.settings.webhookHeaders };
                  delete newHeaders[key];
                  handleSettingsUpdate({ webhookHeaders: newHeaders });
                }}
                className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
              >
                ×
              </button>
            </div>
          ))}
          <button
            onClick={() => {
              const newHeaders = { ...trigger.settings.webhookHeaders, '': '' };
              handleSettingsUpdate({ webhookHeaders: newHeaders });
            }}
            className="text-sm text-nubank-purple hover:text-nubank-purple/80"
          >
            + Add Header
          </button>
        </div>
      </div>

      {/* Test Section */}
      <div className="border-t border-gray-200 pt-4">
        {renderTestButton()}
      </div>
    </div>
  );

  const renderApiConfig = () => (
    <div className="space-y-6">
      {/* API Configuration */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <Key className="w-4 h-4 mr-2" />
          API Configuration
        </h4>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">API Endpoint</label>
            <input
              type="text"
              value={trigger.settings.apiEndpoint || '/api/flows/start'}
              onChange={(e) => handleSettingsUpdate({ apiEndpoint: e.target.value })}
              placeholder="/api/flows/start"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">API Key</label>
            <div className="flex space-x-2">
              <div className="flex-1 relative">
                <input
                  type={showApiKey ? "text" : "password"}
                  value={trigger.settings.apiKey || ''}
                  onChange={(e) => handleSettingsUpdate({ apiKey: e.target.value })}
                  placeholder="Generated API key will appear here"
                  className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
                />
                <button
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4 text-gray-400" /> : <Eye className="w-4 h-4 text-gray-400" />}
                </button>
              </div>
              <button
                onClick={generateApiKey}
                className="px-3 py-2 bg-nubank-purple text-white rounded-lg text-sm hover:bg-nubank-purple/90"
              >
                Generate
              </button>
              <button
                onClick={() => copyToClipboard(trigger.settings.apiKey || '')}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                title="Copy API Key"
              >
                <Copy className="w-4 h-4 text-gray-500" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Usage Example */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <Code className="w-4 h-4 mr-2" />
          Usage Example
        </h4>
        <div className="bg-gray-900 rounded-lg p-4 text-sm">
          <pre className="text-green-400 whitespace-pre-wrap">
{`curl -X POST \\
  https://api.nubank.com${trigger.settings.apiEndpoint || '/api/flows/start'} \\
  -H "Authorization: Bearer ${trigger.settings.apiKey || '[API_KEY]'}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "user_id": "user123",
    "flow_data": {
      "utm_source": "email",
      "customer_segment": "premium"
    }
  }'`}
          </pre>
        </div>
      </div>

      {/* Test Section */}
      <div className="border-t border-gray-200 pt-4">
        {renderTestButton()}
      </div>
    </div>
  );

  const renderPublicFormConfig = () => (
    <div className="space-y-6">
      {/* Form Configuration */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <Globe className="w-4 h-4 mr-2" />
          Public Form Settings
        </h4>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Form Title</label>
            <input
              type="text"
              value={trigger.settings.publicFormTitle || ''}
              onChange={(e) => handleSettingsUpdate({ publicFormTitle: e.target.value })}
              placeholder="Enter a title for the public form"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Form Description</label>
            <textarea
              value={trigger.settings.publicFormDescription || ''}
              onChange={(e) => handleSettingsUpdate({ publicFormDescription: e.target.value })}
              placeholder="Describe what this form is for"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
            />
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="allowAnonymous"
              checked={trigger.settings.allowAnonymous || false}
              onChange={(e) => handleSettingsUpdate({ allowAnonymous: e.target.checked })}
              className="w-4 h-4 text-nubank-purple border-gray-300 rounded focus:ring-nubank-purple"
            />
            <label htmlFor="allowAnonymous" className="text-sm text-gray-700">
              Allow anonymous submissions
            </label>
          </div>
        </div>
      </div>

      {/* Generated URL */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <ExternalLink className="w-4 h-4 mr-2" />
          Generated URL
        </h4>
        <div className="flex space-x-2">
          <input
            type="text"
            value={`https://forms.nubank.com/f/${trigger.id}`}
            readOnly
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50"
          />
          <button
            onClick={() => copyToClipboard(`https://forms.nubank.com/f/${trigger.id}`)}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            title="Copy URL"
          >
            <Copy className="w-4 h-4 text-gray-500" />
          </button>
          <button
            onClick={() => window.open(`https://forms.nubank.com/f/${trigger.id}`, '_blank')}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            title="Open Form"
          >
            <ExternalLink className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Preview/Test */}
      <div className="border-t border-gray-200 pt-4">
        {renderTestButton()}
      </div>
    </div>
  );

  const renderEmailLinkConfig = () => (
    <div className="space-y-6">
      {/* Email Configuration */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <Mail className="w-4 h-4 mr-2" />
          Email Configuration
        </h4>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Email Subject</label>
            <input
              type="text"
              value={trigger.settings.emailSubject || ''}
              onChange={(e) => handleSettingsUpdate({ emailSubject: e.target.value })}
              placeholder="Complete your application"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">From Email</label>
            <input
              type="email"
              value={trigger.settings.emailSender || ''}
              onChange={(e) => handleSettingsUpdate({ emailSender: e.target.value })}
              placeholder="noreply@nubank.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Email Template</label>
            <textarea
              value={trigger.settings.emailTemplate || ''}
              onChange={(e) => handleSettingsUpdate({ emailTemplate: e.target.value })}
              placeholder="Hello {name}, please complete your application by clicking the link below..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Use {'{name}'}, {'{email}'}, and other variables to personalize the email
            </p>
          </div>
        </div>
      </div>

      {/* Integration Info */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <Info className="w-4 h-4 mr-2" />
          Integration Endpoint
        </h4>
        <div className="bg-gray-900 rounded-lg p-4 text-sm">
          <pre className="text-green-400 whitespace-pre-wrap">
{`POST /api/flows/${trigger.id}/send-email
{
  "recipient": "user@example.com",
  "variables": {
    "name": "John Doe",
    "custom_data": "value"
  }
}`}
          </pre>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-4">
        {renderTestButton()}
      </div>
    </div>
  );

  const renderQrCodeConfig = () => (
    <div className="space-y-6">
      {/* QR Code Configuration */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <QrCode className="w-4 h-4 mr-2" />
          QR Code Settings
        </h4>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">QR Code Size (px)</label>
            <input
              type="number"
              value={trigger.settings.qrCodeSize || 200}
              onChange={(e) => handleSettingsUpdate({ qrCodeSize: parseInt(e.target.value) })}
              min="100"
              max="500"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Custom Data (optional)</label>
            <input
              type="text"
              value={trigger.settings.qrCodeData || ''}
              onChange={(e) => handleSettingsUpdate({ qrCodeData: e.target.value })}
              placeholder="utm_source=qr&campaign=branch_promo"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Additional parameters to include in the QR code URL
            </p>
          </div>
        </div>
      </div>

      {/* Generated QR Code Preview */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3">Preview</h4>
        <div className="flex items-center space-x-4">
          <div className="w-32 h-32 bg-gray-200 rounded-lg flex items-center justify-center">
            <QrCode className="w-16 h-16 text-gray-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-600 mb-2">QR Code URL:</p>
            <code className="text-xs bg-gray-100 p-2 rounded block">
              https://flow.nubank.com/start/{trigger.id}
              {trigger.settings.qrCodeData && `?${trigger.settings.qrCodeData}`}
            </code>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-4 space-y-3">
        <button
          className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm"
        >
          Download QR Code (PNG)
        </button>
        {renderTestButton()}
      </div>
    </div>
  );

  const renderScheduledConfig = () => (
    <div className="space-y-6">
      {/* Schedule Configuration */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <Clock className="w-4 h-4 mr-2" />
          Schedule Configuration
        </h4>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Schedule Type</label>
            <select
              value={trigger.settings.scheduleType || 'once'}
              onChange={(e) => handleSettingsUpdate({ scheduleType: e.target.value as 'once' | 'recurring' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
            >
              <option value="once">One-time execution</option>
              <option value="recurring">Recurring execution</option>
            </select>
          </div>

          {trigger.settings.scheduleType === 'once' ? (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">Execution Date & Time</label>
              <input
                type="datetime-local"
                value={trigger.settings.scheduleDate ? new Date(trigger.settings.scheduleDate).toISOString().slice(0, 16) : ''}
                onChange={(e) => handleSettingsUpdate({ scheduleDate: new Date(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">Recurrence</label>
              <select
                value={trigger.settings.scheduleRecurrence || 'daily'}
                onChange={(e) => handleSettingsUpdate({ scheduleRecurrence: e.target.value as 'daily' | 'weekly' | 'monthly' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Cron Expression Info */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <Code className="w-4 h-4 mr-2" />
          Generated Cron Expression
        </h4>
        <code className="block bg-gray-100 p-3 rounded-lg text-sm">
          {trigger.settings.scheduleType === 'once' 
            ? 'One-time execution scheduled'
            : trigger.settings.scheduleRecurrence === 'daily' 
              ? '0 0 * * *'
              : trigger.settings.scheduleRecurrence === 'weekly'
                ? '0 0 * * 0'
                : '0 0 1 * *'
          }
        </code>
      </div>

      <div className="border-t border-gray-200 pt-4">
        {renderTestButton()}
      </div>
    </div>
  );

  const renderManualConfig = () => (
    <div className="space-y-6">
      {/* Manual Trigger Configuration */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <User className="w-4 h-4 mr-2" />
          Manual Trigger Settings
        </h4>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="requiresApproval"
              checked={trigger.settings.requiresApproval || false}
              onChange={(e) => handleSettingsUpdate({ requiresApproval: e.target.checked })}
              className="w-4 h-4 text-nubank-purple border-gray-300 rounded focus:ring-nubank-purple"
            />
            <label htmlFor="requiresApproval" className="text-sm text-gray-700">
              Require approval before execution
            </label>
          </div>

          {trigger.settings.requiresApproval && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">Approvers (email addresses)</label>
              <textarea
                value={(trigger.settings.approvers || []).join('\n')}
                onChange={(e) => handleSettingsUpdate({ 
                  approvers: e.target.value.split('\n').filter(email => email.trim()) 
                })}
                placeholder="manager@nubank.com&#10;supervisor@nubank.com"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-nubank-purple focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                One email address per line
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Usage Info */}
      <div>
        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
          <Info className="w-4 h-4 mr-2" />
          Manual Trigger Usage
        </h4>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            This trigger allows operators to manually start flows from the admin dashboard. 
            {trigger.settings.requiresApproval 
              ? ' Approval from designated approvers is required before execution.'
              : ' Flows can be started immediately by authorized operators.'
            }
          </p>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-4">
        <button
          className="w-full px-4 py-2 bg-nubank-purple text-white rounded-lg hover:bg-nubank-purple/90 text-sm"
        >
          Trigger Flow Manually
        </button>
      </div>
    </div>
  );

  const renderConfigContent = () => {
    switch (trigger.type) {
      case 'webhook':
        return renderWebhookConfig();
      case 'api':
        return renderApiConfig();
      case 'public_form':
        return renderPublicFormConfig();
      case 'email_link':
        return renderEmailLinkConfig();
      case 'qr_code':
        return renderQrCodeConfig();
      case 'scheduled':
        return renderScheduledConfig();
      case 'manual':
        return renderManualConfig();
      default:
        return <div className="text-center text-gray-500 py-8">No configuration available for this trigger type.</div>;
    }
  };

  const getTriggerIcon = () => {
    const iconMap = {
      webhook: Webhook,
      public_form: Globe,
      email_link: Mail,
      qr_code: QrCode,
      api: Key,
      scheduled: Clock,
      manual: User
    };
    return iconMap[trigger.type] || Settings;
  };

  const TriggerIcon = getTriggerIcon();

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-nubank-purple/10 rounded-lg flex items-center justify-center">
              <TriggerIcon className="w-5 h-5 text-nubank-purple" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{trigger.name}</h2>
              <p className="text-sm text-gray-500">Configure {trigger.type.replace('_', ' ')} trigger settings</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onUpdate(trigger.settings)}
              className="flex items-center space-x-2 px-3 py-2 bg-nubank-purple text-white rounded-lg hover:bg-nubank-purple/90 text-sm"
            >
              <Save className="w-4 h-4" />
              <span>Save</span>
            </button>
          </div>
        </div>
      </div>

      {/* Configuration Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {renderConfigContent()}
      </div>
    </div>
  );
};

export default TriggerConfigEditor;
